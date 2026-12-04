import { useEffect, useRef, useState } from 'react';

/* A breath of wind through the hero's hair.
 *
 * The photograph is a still, so the movement is made by displacing where the
 * image is sampled: each pixel is read from a little to one side, by an
 * amount that travels down the hair as a slow wave. A greyscale mask decides
 * how much any pixel may move - white over the free-hanging length, black
 * over the wall, the top, the face and the crown, which in a real breeze
 * barely move. Without that mask the whole picture would ripple like water.
 *
 * It runs on the GPU as a single fragment shader: two texture reads and some
 * arithmetic per pixel, which a phone draws without noticing. It is also the
 * reason this is not an SVG filter - feTurbulence re-rasterises the whole
 * hero every frame on the CPU.
 *
 * The <img> underneath is left in place and never removed: it is what the
 * browser paints first and measures for LCP, it is what shows if WebGL is
 * missing, and it is what stays if the visitor asked for less motion. The
 * canvas only fades in over it once the breeze is actually running, and the
 * cover-cropping is recomputed here so the two line up exactly.
 */

interface Props {
  src: string;
  maskSrc: string;
  alt: string;
  className?: string;
  /* where the photo is anchored inside the frame, as object-position does:
     0 = left edge, 0.5 = centre, 1 = right edge. The phone anchors right,
     where the hair is, so it needs its own value. */
  focusX?: number;
  focusMobileX?: number;
  focusY?: number;
}

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

/* The wave: two sines of different lengths running down the hair at
   different speeds, so the crests never line up twice the same way and the
   motion does not read as a loop. A third, very slow sine swells and calms
   the whole thing, which is what a breeze actually does. */
const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform vec2 uScale;
uniform vec2 uOffset;
uniform float uTime;
uniform float uAmp;

void main() {
  vec2 uv = v * uScale + uOffset;
  float m = texture2D(uMask, uv).r;

  float gust = 0.62 + 0.38 * sin(uTime * 0.26);
  float w =
      sin(uv.y * 11.0 - uTime * 0.85) * 0.60
    + sin(uv.y * 23.0 - uTime * 1.35 + 1.7) * 0.28
    + sin(uv.x * 7.0 + uTime * 0.5) * 0.12;

  vec2 d = vec2(w, w * 0.22) * m * uAmp * gust;
  gl_FragColor = texture2D(uTex, uv + d);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
  return s;
}

function load(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('image: ' + src));
    i.src = src;
  });
}

export default function HeroBreeze({
  src, maskSrc, alt, className, focusX = 0.5, focusMobileX = 1, focusY = 0.5,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = canvas.current, box = holder.current;
    if (!cv || !box) return;

    const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;                       // no WebGL: the <img> is already right

    let raf = 0, stop = false, visible = true;
    let prog: WebGLProgram | null = null;
    /* the loop is set up inside an async body, so what has to be undone is
       held out here where the cleanup can reach it */
    let io: IntersectionObserver | null = null;
    let onResize: (() => void) | null = null;

    (async () => {
      let photo: HTMLImageElement, mask: HTMLImageElement;
      try {
        [photo, mask] = await Promise.all([load(src), load(maskSrc)]);
      } catch {
        return;                            // a missing mask must not blank the hero
      }
      if (stop) return;

      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const tex = (img: HTMLImageElement, unit: number) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      };
      tex(photo, 0);
      tex(mask, 1);
      gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
      gl.uniform1i(gl.getUniformLocation(prog, 'uMask'), 1);

      const uScale = gl.getUniformLocation(prog, 'uScale');
      const uOffset = gl.getUniformLocation(prog, 'uOffset');
      const uTime = gl.getUniformLocation(prog, 'uTime');
      const uAmp = gl.getUniformLocation(prog, 'uAmp');

      /* object-fit: cover, worked out by hand - the canvas has no such
         property, and the crop has to match the <img> it replaces. */
      const fit = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = Math.round(box.clientWidth * dpr);
        const ch = Math.round(box.clientHeight * dpr);
        if (!cw || !ch) return false;
        if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
        gl.viewport(0, 0, cw, ch);

        const frame = cw / ch, photoAR = photo.width / photo.height;
        const phone = box.clientWidth <= 640;
        const fx = phone ? focusMobileX : focusX;
        if (photoAR > frame) {
          const s = frame / photoAR;
          gl.uniform2f(uScale, s, 1);
          gl.uniform2f(uOffset, (1 - s) * fx, 0);
        } else {
          const s = photoAR / frame;
          gl.uniform2f(uScale, 1, s);
          /* the texture is flipped, so the vertical anchor is too */
          gl.uniform2f(uOffset, 0, (1 - s) * (1 - focusY));
        }
        /* a wider frame shows more hair, so the same pixel sway needs a
           smaller slice of the texture */
        gl.uniform1f(uAmp, phone ? 0.0075 : 0.0055);
        return true;
      };
      if (!fit()) return;

      io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.01 });
      io.observe(box);
      onResize = () => { fit(); };
      window.addEventListener('resize', onResize);

      const t0 = performance.now();
      const frame = (t: number) => {
        if (stop) return;
        /* off screen or in a background tab: draw nothing at all */
        if (visible && !document.hidden) {
          gl.uniform1f(uTime, (t - t0) / 1000);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      setLive(true);
    })();

    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      if (onResize) window.removeEventListener('resize', onResize);
      if (prog) gl.deleteProgram(prog);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    };
  }, [src, maskSrc, focusX, focusMobileX, focusY]);

  return (
    <div ref={holder} className="absolute inset-0" style={{ overflow: 'hidden' }}>
      <img src={src} alt={alt} className={className} />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
        style={{
          opacity: live ? 1 : 0,
          transition: 'opacity 600ms ease',
          pointerEvents: 'none',
          display: 'block',
        }}
      />
    </div>
  );
}
