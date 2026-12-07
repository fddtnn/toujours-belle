import { useEffect, useRef, useState, useCallback } from 'react';
import { useLanguage, tl } from '../context/LanguageContext';
import { hairstyles, type Hairstyle } from './hairstyles';
import { hairColors, getColorFilter, type HairColor } from './colorUtils';
import {
  Camera, Upload, Download, RotateCcw, Sparkles,
  Droplets, AlertCircle, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router';

/* ─── HELPERS ─── */
function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src; s.crossOrigin = 'anonymous';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}

/* Alpha bounding box of a wig PNG, as ratios of the image. The files carry
   very different transparent margins, so placing them by the image edge puts
   each wig somewhere different on the head. */
function measureContentBox(img: HTMLImageElement) {
  const W = 200;
  const H = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * W));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { left: 0, top: 0, w: 1, h: 1 };
  ctx.drawImage(img, 0, 0, W, H);
  let d: Uint8ClampedArray;
  try { d = ctx.getImageData(0, 0, W, H).data; }
  catch { return { left: 0, top: 0, w: 1, h: 1 }; }

  let minX = W, maxX = -1, minY = H, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 16) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { left: 0, top: 0, w: 1, h: 1 };
  return {
    left: minX / W,
    top: minY / H,
    w: (maxX - minX + 1) / W,
    h: (maxY - minY + 1) / H,
  };
}

/* ─── COMPONENT ─── */
export default function VirtualHairTryOn() {
  const { lang } = useLanguage();

  /* Refs */
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const hairImgRef = useRef<HTMLImageElement | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number>(0);
  const landmarksRef = useRef<any>(null);
  const faceMeshRef = useRef<any>(null);
  const landmarksAtRef = useRef<number>(0);
  const frameLoopRef = useRef<{ stopped: boolean }>({ stopped: true });
  const sendWarnedRef = useRef(false);
  /* Where the actual hair sits inside its PNG, as ratios of the image.
     The wig files have wildly different transparent margins (top padding runs
     from 5% to 21%), so anchoring to the image edge makes each wig land in a
     different place on the head. */
  const hairBoxRef = useRef({ left: 0, top: 0, w: 1, h: 1 });

  /* State */
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [isStreaming, setIsStreaming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadStep, setLoadStep] = useState('');
  const [error, setError] = useState('');
  const [noFace, setNoFace] = useState(false);
  /* There may be no cut-outs at all: the catalogue is being renewed, and the
     camera still has to work without one. */
  const [selectedHair, setSelectedHair] = useState<Hairstyle | null>(hairstyles[2] ?? null);
  const [selectedColor, setSelectedColor] = useState<HairColor>(hairColors[0]);
  const [hasUpload, setHasUpload] = useState(false);

  /* The render loop runs from requestAnimationFrame and must not be recreated
     on every selection change, so it reads the current style/colour through
     refs rather than through its closure (which would go stale). */
  const selectedHairRef = useRef(selectedHair);
  const selectedColorRef = useRef(selectedColor);
  useEffect(() => { selectedHairRef.current = selectedHair; }, [selectedHair]);
  useEffect(() => { selectedColorRef.current = selectedColor; }, [selectedColor]);

  /* ─── Load hair image ─── */
  useEffect(() => {
    if (!selectedHair) { hairImgRef.current = null; return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      hairImgRef.current = img;
      hairBoxRef.current = measureContentBox(img);
    };
    img.src = selectedHair.image;
  }, [selectedHair]);

  /* Match the canvas bitmap to the source's real pixel size.
     MediaPipe returns landmarks normalised to the source frame, and both the
     <video> and <canvas> are laid out with object-cover. If their aspect ratios
     differ the browser crops them differently, so the overlay lands beside the
     head instead of on it — the camera usually ignores the 640x480 hint and
     hands back 1280x720. */
  const syncCanvasToSource = useCallback((w: number, h: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }, []);

  /* ─── Init MediaPipe FaceMesh ─── */
  const initFaceMesh = useCallback(async () => {
    if (faceMeshRef.current) return;
    setLoadStep(tl(lang, { fr: 'Chargement MediaPipe...', ar: 'جاري تحميل MediaPipe...' }));

    try {
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js');
      await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');

      const fm = new (window as any).FaceMesh({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      });

      fm.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      fm.onResults((results: any) => {
        if (results.multiFaceLandmarks?.length > 0) {
          landmarksRef.current = results.multiFaceLandmarks[0];
          landmarksAtRef.current = performance.now();
          setNoFace(false);
        } else if (performance.now() - landmarksAtRef.current > 700) {
          // Hold the last good landmarks briefly: a single dropped detection
          // shouldn't make the wig blink off or flash the "no face" warning.
          landmarksRef.current = null;
          setNoFace(true);
        }
      });

      faceMeshRef.current = fm;
    } catch (e) {
      console.error('MediaPipe init failed:', e);
      throw e;
    }
  }, [lang]);

  /* ─── Render loop ─── */
  const renderLoop = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Keep the canvas the same shape as whatever it is overlaying, so
    // object-cover crops both identically and normalised landmarks map 1:1.
    if (mode === 'camera' && video?.videoWidth) {
      syncCanvasToSource(video.videoWidth, video.videoHeight);
    } else if (mode === 'upload' && uploadedImgRef.current) {
      const img = uploadedImgRef.current;
      syncCanvasToSource(img.naturalWidth, img.naturalHeight);
    }

    const cw = canvas.width;
    const ch = canvas.height;

    // Clear canvas (transparent — video/image shows through behind)
    ctx.clearRect(0, 0, cw, ch);

    // In upload mode, draw the image as background. The canvas now matches the
    // image's aspect exactly, so it fills without letterboxing.
    if (mode === 'upload' && uploadedImgRef.current) {
      ctx.drawImage(uploadedImgRef.current, 0, 0, cw, ch);
    }

    // Draw hair overlay. The camera preview is CSS-mirrored, so landmark x is
    // mirrored in drawHair rather than by flipping the context — flipping would
    // also invert the head-tilt rotation.
    const lm = landmarksRef.current;
    if (lm && selectedHairRef.current && hairImgRef.current?.complete) {
      drawHair(ctx, lm, cw, ch, mode === 'camera');
    }

    rafRef.current = requestAnimationFrame(renderLoop);
  }, [mode, isStreaming, syncCanvasToSource]);

  /* ─── Draw hair on canvas ─── */
  const drawHair = (
    ctx: CanvasRenderingContext2D,
    lm: any[],
    cw: number,
    ch: number,
    mirrored: boolean,
  ) => {
    const hair = hairImgRef.current!;
    const style = selectedHairRef.current!;
    const color = selectedColorRef.current;

    // Landmarks come from the un-mirrored frame; the preview is mirrored.
    const px = (p: any) => (mirrored ? 1 - p.x : p.x) * cw;
    const py = (p: any) => p.y * ch;

    const forehead = lm[10];   // top-centre of the forehead
    const chin = lm[152];      // bottom of the chin
    const leftT = lm[234];     // left temple
    const rightT = lm[454];    // right temple

    const cx = (px(leftT) + px(rightT)) / 2;
    const foreheadY = py(forehead);

    // Temple width collapses when the head turns, which made the wig shrink.
    // Face height is unaffected by yaw, so use it as a floor for the width.
    const templeW = Math.hypot(px(rightT) - px(leftT), py(rightT) - py(leftT));
    const faceH = Math.hypot(px(chin) - px(forehead), py(chin) - py(forehead));
    const headW = Math.max(templeW, faceH * 0.72);

    // Size by the visible hair, not the padded image, so every wig lands the
    // same way regardless of how much empty margin its PNG carries.
    const box = hairBoxRef.current;
    const scale = (headW * 2.15 * style.scale) / (hair.width * box.w);
    const dw = hair.width * scale;
    const dh = hair.height * scale;

    // Sit the wig on the skull: anchor to the forehead and lift by a fraction
    // of the face height so the cap covers the hairline instead of floating.
    const drawX = cx - (box.left + box.w / 2) * dw;
    // Put the top of the visible hair just above the hairline, the way a real
    // cap edge sits. Measured from the alpha box so a wig with a 21% top margin
    // lands like one with 5%.
    const capY = foreheadY - faceH * 0.30 + style.offsetY * faceH;
    const drawY = capY - box.top * dh;

    // Head tilt, measured in the same (already mirrored) space as we draw.
    // Mirroring swaps which temple appears on the left, so the vector has to be
    // taken from the on-screen-left temple to the on-screen-right one. Using the
    // raw order here pointed the vector backwards and atan2 returned ~180deg,
    // which rotated the whole wig upside down.
    const screenLeft = mirrored ? rightT : leftT;
    const screenRight = mirrored ? leftT : rightT;
    const tilt = Math.atan2(
      py(screenRight) - py(screenLeft),
      px(screenRight) - px(screenLeft),
    );

    ctx.save();
    ctx.translate(cx, foreheadY);
    ctx.rotate(tilt);
    ctx.translate(-cx, -foreheadY);

    if (color.hex !== '#0a0a0a') {
      ctx.filter = getColorFilter(color.hex);
    }
    ctx.drawImage(hair, drawX, drawY, dw, dh);
    ctx.filter = 'none';
    ctx.restore();
  };

  /* ─── Feed frames to FaceMesh ───
     Must never stop on its own. The previous version bailed out permanently the
     first time the video reported `paused`, which happens routinely while a
     mobile camera is starting up or after the tab is backgrounded — after that
     no landmarks ever arrived again and the overlay simply never appeared. */
  const startFrameLoop = useCallback((video: HTMLVideoElement) => {
    frameLoopRef.current.stopped = true;          // retire any previous loop
    const token = { stopped: false };
    frameLoopRef.current = token;
    sendWarnedRef.current = false;

    const pump = async () => {
      if (token.stopped) return;
      const fm = faceMeshRef.current;

      // A paused stream is recoverable - nudge it rather than giving up.
      if (video.paused && !video.ended) video.play().catch(() => {});

      // Sending a frame before the video has real dimensions yields a blank
      // image, which reads as "no face".
      const ready =
        fm && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0;

      if (ready) {
        try {
          await fm.send({ image: video });
        } catch (e) {
          if (!sendWarnedRef.current) {
            sendWarnedRef.current = true;
            console.error('[try-on] FaceMesh send failed:', e);
          }
        }
      }

      if (token.stopped) return;
      setTimeout(pump, 80); // ~12 fps is plenty for tracking
    };

    pump();
  }, []);

  /* ─── Start camera (raw getUserMedia, not MediaPipe Camera) ─── */
  const startCamera = useCallback(async () => {
    setLoading(true);
    setError('');
    setLoadStep(tl(lang, { fr: 'Accès à la caméra...', ar: 'الوصول إلى الكاميرا...' }));

    try {
      // Raw getUserMedia first
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) throw new Error('No video element');

      video.srcObject = stream;
      await video.play();

      setIsStreaming(true);
      setMode('camera');

      // Start render loop immediately
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(renderLoop);

      // Then init FaceMesh in background
      setLoadStep(tl(lang, { fr: 'Chargement IA...', ar: 'جاري تحميل الذكاء الاصطناعي...' }));
      await initFaceMesh();

      startFrameLoop(video);

    } catch (e: any) {
      console.error('Camera error:', e);
      setError(
        e.name === 'NotAllowedError'
          ? (tl(lang, { fr: 'Accès caméra refusé. Autorisez la caméra dans votre navigateur.', ar: 'تم رفض الوصول إلى الكاميرا.' }))
          : (tl(lang, { fr: 'Impossible d\'accéder à la caméra.', ar: 'تعذر الوصول إلى الكاميرا.' }))
      );
    } finally {
      setLoading(false);
      setLoadStep('');
    }
  }, [lang, initFaceMesh, renderLoop, startFrameLoop]);

  /* ─── Stop camera ─── */
  const stopCamera = useCallback(() => {
    frameLoopRef.current.stopped = true;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsStreaming(false);
    landmarksRef.current = null;
    landmarksAtRef.current = 0;
  }, []);

  /* ─── Own the render loop ───
     This effect is the single owner of the animation frame. Its cleanup runs on
     every re-render (renderLoop's identity changes with mode/isStreaming), so
     it has to restart the loop for *both* modes — previously it only restarted
     for uploads, which meant the loop startCamera kicked off was cancelled by
     the next render and never came back, and the overlay never drew. */
  useEffect(() => {
    const active =
      (mode === 'camera' && isStreaming) || (mode === 'upload' && hasUpload);
    if (!active) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [mode, hasUpload, isStreaming, renderLoop]);

  /* ─── Photo Upload ─── */
  const handleUpload = useCallback(async (file: File) => {
    setLoading(true);
    setError('');

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;

      const img = new Image();
      img.onload = async () => {
        uploadedImgRef.current = img;
        setHasUpload(true);
        setMode('upload');
        stopCamera();

        // Detect face on uploaded image
        try {
          await initFaceMesh();
          if (faceMeshRef.current) {
            await faceMeshRef.current.send({ image: img });
          }
        } catch (e) { console.error('Face detection on upload:', e); }

        setLoading(false);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, [initFaceMesh, stopCamera]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) handleUpload(file);
  }, [handleUpload]);

  /* ─── Download ─── */
  const download = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `toujours-belle-tryon-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  /* ─── Reset ─── */
  const resetAll = useCallback(() => {
    stopCamera();
    setHasUpload(false);
    uploadedImgRef.current = null;
    landmarksRef.current = null;
    setMode('camera');
    setError('');
    setNoFace(false);
  }, [stopCamera]);

  /* Cleanup */
  useEffect(() => {
    return () => { stopCamera(); };
  }, [stopCamera]);

  /* Every style at once: the cut tabs were taken out. */
  const filtered = hairstyles;

  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: '#0f0f0f', color: '#faf6f4' }}>
      {/* Back to Home */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 m-4 text-sm transition-colors hover:text-[#d4a5a5]"
        style={{ color: '#8a8a8a' }}
      >
        <ArrowLeft size={18} />
        {tl(lang, { fr: "Retour à l'accueil", ar: 'العودة إلى الرئيسية' })}
      </button>
      {/* Header */}
      <div className="text-center px-4" style={{ padding: '10px 0 25px' }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles size={18} color="#d4a5a5" />
          <p style={{ fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#d4a5a5' }}>
            {tl(lang, { fr: 'ESSAYAGE VIRTUEL IA OFFERT', ar: 'تجربة افتراضية بالذكاء الاصطناعي' })}
          </p>
        </div>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 400, fontSize: 'clamp(1.8rem,4vw,2.8rem)', lineHeight: 1.15, marginBottom: '8px', color: '#faf6f4' }}>
          {tl(lang, { fr: 'Essayage Virtuel de Cheveux', ar: 'تجربة الشعر الافتراضية' })}
        </h1>
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: '14px', color: '#8a8a8a', maxWidth: '500px', margin: '0 auto' }}>
          {tl(lang, { fr: 'Essayez différentes coupes et couleurs en temps réel.', ar: 'جربي مختلف القصات والألوان في الوقت الفعلي.' })}
        </p>
      </div>

      {/* Main */}
      <div className="max-w-[1200px] mx-auto px-4 flex flex-col lg:flex-row gap-5" style={{ paddingBottom: '50px' }}>

        {/* LEFT — Preview */}
        <div className="w-full lg:w-[55%] flex flex-col gap-3">
          <div
            className="relative rounded-2xl overflow-hidden"
            style={{ backgroundColor: '#1a1a1a', boxShadow: '0 8px 40px rgba(0,0,0,0.4)', aspectRatio: '4/3' }}
            onDragOver={e => e.preventDefault()}
            onDrop={onDrop}
          >
            {/* Video: visible with mirror effect so user sees their face */}
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }} playsInline muted autoPlay />

            {/* Canvas: hair overlay drawn on top (transparent where no hair) */}
            <canvas ref={canvasRef} width={640} height={480} className="absolute inset-0 w-full h-full object-cover" style={{ zIndex: 2 }} />

            {/* Loading */}
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ backgroundColor: 'rgba(15,15,15,0.88)' }}>
                <div className="w-10 h-10 rounded-full border-[3px] border-t-transparent animate-spin mb-3" style={{ borderColor: '#d4a5a5', borderTopColor: 'transparent' }} />
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: '13px', color: '#8a8a8a' }}>{loadStep}</p>
              </div>
            )}

            {/* No face */}
            {noFace && (isStreaming || hasUpload) && !loading && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full" style={{ backgroundColor: 'rgba(26,26,26,0.92)', border: '1px solid #3a3a3a' }}>
                <AlertCircle size={14} color="#d4a5a5" />
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: '11px', color: '#faf6f4' }}>
                  {tl(lang, { fr: 'Aucun visage — centrez votre visage', ar: 'لا يوجد وجه في المنتصف' })}
                </span>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6" style={{ backgroundColor: 'rgba(15,15,15,0.92)' }}>
                <AlertCircle size={28} color="#c41e3a" className="mb-2" />
                <p className="text-center mb-4" style={{ fontFamily: "'Inter',sans-serif", fontSize: '14px', color: '#faf6f4' }}>{error}</p>
                <button
                  onClick={() => { setError(''); setMode('upload'); fileInputRef.current?.click(); }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full"
                  style={{ backgroundColor: '#d4a5a5', color: '#1a1a1a', fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '13px', border: 'none', cursor: 'pointer' }}
                >
                  <Upload size={15} />
                  {tl(lang, { fr: 'Utiliser une Photo', ar: 'استخدمي صورة' })}
                </button>
              </div>
            )}

            {/* Placeholder */}
            {!isStreaming && !hasUpload && !loading && !error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <Camera size={36} color="#3a3a3a" />
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: '13px', color: '#8a8a8a' }}>
                  {tl(lang, { fr: 'Activez la caméra ou uploadez une photo', ar: 'شغّلي الكاميرا أو ارفعي صورة' })}
                </p>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={isStreaming ? stopCamera : startCamera}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full"
              style={{ backgroundColor: isStreaming ? '#c41e3a' : '#d4a5a5', color: '#1a1a1a', fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '12px', border: 'none', cursor: 'pointer' }}
            >
              <Camera size={14} />
              {isStreaming ? (tl(lang, { fr: 'Arrêter', ar: 'إيقاف' })) : (tl(lang, { fr: 'Démarrer Caméra', ar: 'تشغيل الكاميرا' }))}
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full"
              style={{ backgroundColor: '#1a1a1a', color: '#faf6f4', fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '12px', border: '1px solid #3a3a3a', cursor: 'pointer' }}
            >
              <Upload size={14} />
              {tl(lang, { fr: 'Upload Photo', ar: 'رفع صورة' })}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />

            {(isStreaming || hasUpload) && (
              <button onClick={download} className="flex items-center gap-2 px-4 py-2.5 rounded-full" style={{ backgroundColor: '#1a1a1a', color: '#faf6f4', fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '12px', border: '1px solid #3a3a3a', cursor: 'pointer' }}>
                <Download size={14} />
                {tl(lang, { fr: 'Télécharger', ar: 'تحميل' })}
              </button>
            )}

            <button onClick={resetAll} className="flex items-center gap-2 px-4 py-2.5 rounded-full" style={{ backgroundColor: 'transparent', color: '#8a8a8a', fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '12px', border: '1px solid #2a2a2a', cursor: 'pointer' }}>
              <RotateCcw size={13} />
              {tl(lang, { fr: 'Réinitialiser', ar: 'إعادة' })}
            </button>
          </div>
        </div>

        {/* RIGHT — Catalog */}
        <div className="w-full lg:w-[45%] flex flex-col gap-4">
          {/* Hairstyle grid */}
          {filtered.length === 0 && (
            <div className="rounded-xl flex flex-col items-center justify-center text-center px-6 py-10 gap-2"
              style={{ backgroundColor: '#1a1a1a', border: '1px dashed #2f2f2f' }}>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: '20px', color: '#d4a5a5', margin: 0 }}>
                {tl(lang, { fr: 'Bientôt disponible', ar: 'قريباً' })}
              </p>
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: '12.5px', lineHeight: 1.7, color: '#8a8a8a', margin: 0, maxWidth: '320px' }}>
                {tl(lang, {
                  fr: 'Nos modèles à essayer arrivent. La caméra fonctionne déjà : installez-vous, le miroir est prêt.',
                  ar: 'الموديلات في الطريق. الكاميرا تعمل من الآن: المرآة جاهزة.',
                })}
              </p>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            {filtered.map(hs => (
              <button key={hs.id} onClick={() => setSelectedHair(hs)}
                className="relative rounded-xl overflow-hidden"
                style={{ aspectRatio: '3/4', border: selectedHair?.id === hs.id ? '2px solid #d4a5a5' : '2px solid transparent', padding: 0, background: '#1a1a1a', cursor: 'pointer' }}>
                <img src={hs.image} alt="" className="w-full h-full object-cover"
                  style={{ filter: selectedColor.hex !== '#0a0a0a' ? getColorFilter(selectedColor.hex) : 'none' }} loading="lazy" />
                <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5" style={{ background: 'linear-gradient(to top,rgba(0,0,0,0.7),transparent)' }}>
                  <p style={{ fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '10px', color: '#faf6f4', textAlign: 'center' }}>
                    {tl(lang, { fr: hs.nameFr, ar: hs.nameAr })}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Color picker */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Droplets size={13} color="#d4a5a5" />
              <p style={{ fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8a8a8a' }}>
                {tl(lang, { fr: 'COULEUR', ar: 'اللون' })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {hairColors.map(c => (
                <button key={c.hex} onClick={() => setSelectedColor(c)} className="flex flex-col items-center gap-1" style={{ background: 'none', border: 'none', cursor: 'pointer', transform: selectedColor.hex === c.hex ? 'scale(1.12)' : 'scale(1)' }} title={tl(lang, { fr: c.nameFr, ar: c.nameAr })}>
                  <div className="rounded-full" style={{ width: '32px', height: '32px', backgroundColor: c.hex, boxShadow: selectedColor.hex === c.hex ? '0 0 0 3px #d4a5a5,0 0 0 5px #0f0f0f' : '0 2px 6px rgba(0,0,0,0.3)' }} />
                  <span style={{ fontFamily: "'Inter',sans-serif", fontSize: '8px', color: selectedColor.hex === c.hex ? '#faf6f4' : '#8a8a8a' }}>{tl(lang, { fr: c.nameFr, ar: c.nameAr })}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active selection */}
          {selectedHair && (
          <div className="rounded-xl p-3 flex items-center gap-3" style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}>
            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
              <img src={selectedHair.image} alt="" className="w-full h-full object-cover" style={{ filter: selectedColor.hex !== '#0a0a0a' ? getColorFilter(selectedColor.hex) : 'none' }} loading="lazy" />
            </div>
            <div>
              <p style={{ fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: '13px', color: '#faf6f4' }}>{tl(lang, { fr: selectedHair.nameFr, ar: selectedHair.nameAr })}</p>
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: '11px', color: '#8a8a8a' }}>{tl(lang, { fr: selectedColor.nameFr, ar: selectedColor.nameAr })}</p>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
