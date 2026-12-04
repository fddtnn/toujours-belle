import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/* The confirm button, which drives the order away.
 *
 * Pressed, the label clears and the pill becomes a road: a dashed line
 * scrolls past, a little van crosses it behind its own headlight, and a lit
 * stroke travels round the outline. When the stroke closes the circuit the
 * pill settles into the green the site already uses for "added to the
 * basket", and says the order is placed.
 *
 * The colours are the site's - rose on near-black, then that same green -
 * rather than the neon yellow this was modelled on, which would be the only
 * loud thing on a cream page.
 *
 * Everything moves on transform, opacity and stroke-dashoffset, so no frame
 * costs a layout. Asked for less motion, the button skips straight to the
 * finished state and reports immediately: the animation is decoration over
 * a request that has already left.
 */

interface Props {
  label: string;
  busyLabel: string;
  doneLabel: string;
  /* Checked on the press. Returning false means the form is not ready - the
     page shows what is missing and nothing drives off. */
  canStart: () => boolean;
  /* The actual order, sent as the van sets off rather than after it. */
  onWork: () => Promise<void>;
  /* Called once the work AND the drive are both finished, so the page never
     swaps itself out from under a half-played animation. */
  onFinished: () => void;
}

const ROSE = '#d4a5a5';
const GREEN = '#4a7c59';
const RUN = 2.15;                  // seconds, door to door

export default function CompleteOrderButton({
  label, busyLabel, doneLabel, canStart, onWork, onFinished,
}: Props) {
  const root = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<'idle' | 'driving' | 'done'>('idle');
  const [box, setBox] = useState({ w: 320, h: 56 });

  /* the traced outline is an SVG the size of the button, so it has to be
     measured rather than guessed */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const r = box.h / 2;
  const perimeter = 2 * (box.w - box.h) + 2 * Math.PI * (r - 1.5);

  const go = async () => {
    if (state !== 'idle') return;
    const el = root.current;
    if (!el) return;
    if (!canStart()) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setState('driving');

    const q = (s: string) => el.querySelector(s);
    if (calm) {
      await onWork();
      setState('done');
      onFinished();
      return;
    }

    const tl = gsap.timeline();
    tl.to(q('#co-label'), { opacity: 0, y: -8, duration: 0.18, ease: 'power2.in' })
      .set(q('#co-scene'), { opacity: 1 })
      .from(q('#co-road'), { opacity: 0, duration: 0.2 }, '<')
      .fromTo(q('#co-road'),
        { attr: { 'stroke-dashoffset': 0 } },
        { attr: { 'stroke-dashoffset': -140 }, duration: RUN - 0.4, ease: 'none' }, '<')
      .fromTo(q('#co-van'),
        { x: -34, opacity: 0 },
        { x: 10, opacity: 1, duration: 0.32, ease: 'power2.out' }, '<')
      .to(q('#co-van'), { x: box.w - 30, duration: RUN - 0.95, ease: 'power1.inOut' }, '>')
      .to(q('#co-van'), { x: box.w + 40, opacity: 0, duration: 0.3, ease: 'power2.in' }, '>')
      .fromTo(q('#co-trace'),
        { attr: { 'stroke-dashoffset': perimeter } },
        { attr: { 'stroke-dashoffset': 0 }, duration: RUN - 0.25, ease: 'power1.inOut' }, 0.18)
      .to(q('#co-scene'), { opacity: 0, duration: 0.2 }, '>-0.05')
      .add(() => setState('done'))
      .fromTo(q('#co-done'), { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, '>');

    /* the request goes out with the van, not after it */
    await Promise.all([onWork(), tl.then()]);
    onFinished();
  };

  const bg = state === 'done' ? GREEN : 'var(--tb-text)';

  return (
    <button
      ref={root}
      onClick={go}
      disabled={state !== 'idle'}
      aria-live="polite"
      className="w-full relative overflow-hidden"
      style={{
        height: '56px',
        borderRadius: '999px',
        backgroundColor: bg,
        color: 'var(--tb-bg)',
        border: 'none',
        cursor: state === 'idle' ? 'pointer' : 'default',
        transition: 'background-color 420ms ease, box-shadow 420ms ease',
        boxShadow:
          state === 'done'
            ? `0 0 0 1px ${GREEN}, 0 10px 30px rgba(74,124,89,0.32)`
            : `0 0 0 1px rgba(212,165,165,0.45), 0 8px 24px rgba(141,94,94,0.18)`,
        isolation: 'isolate',
      }}
    >
      {/* the label that is there before anything happens */}
      <span
        id="co-label"
        className="absolute inset-0 flex items-center justify-center gap-2"
        style={{
          fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '14px',
          letterSpacing: '0.1em', textTransform: 'uppercase',
          opacity: state === 'idle' ? 1 : undefined,
        }}
      >
        {label}
      </span>

      {/* the road, the van, and its light */}
      <svg
        id="co-scene"
        className="absolute inset-0"
        width="100%" height="100%" viewBox={`0 0 ${box.w} ${box.h}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{ opacity: 0, pointerEvents: 'none' }}
      >
        <defs>
          {/* thrown forward from the headlamp, brightest just ahead of it */}
          <radialGradient id="co-beam" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor={ROSE} stopOpacity="0.55" />
            <stop offset="45%" stopColor={ROSE} stopOpacity="0.22" />
            <stop offset="100%" stopColor={ROSE} stopOpacity="0" />
          </radialGradient>
        </defs>
        <line
          id="co-road"
          x1="12" y1={box.h * 0.68} x2={box.w - 12} y2={box.h * 0.68}
          stroke={ROSE} strokeOpacity="0.42" strokeWidth="2"
          strokeDasharray="10 14" strokeLinecap="round"
        />
        <g id="co-van">
          {/* headlight, thrown ahead of the van */}
          <ellipse cx="46" cy={box.h * 0.6} rx="34" ry={box.h * 0.26} fill="url(#co-beam)" />
          <g fill={ROSE} transform={`translate(0 ${box.h * 0.68 - 15})`}>
            <rect x="0" y="2" width="13" height="10" rx="2" />
            <path d="M13 5 h5 l4 4 v3 h-9 z" />
            <circle cx="5" cy="14" r="2.6" />
            <circle cx="17" cy="14" r="2.6" />
          </g>
        </g>
      </svg>

      {/* the lit stroke running round the outline */}
      <svg
        className="absolute inset-0"
        width="100%" height="100%" viewBox={`0 0 ${box.w} ${box.h}`}
        aria-hidden="true"
        style={{ pointerEvents: 'none', overflow: 'visible' }}
      >
        <rect
          id="co-trace"
          x="1.5" y="1.5" width={Math.max(box.w - 3, 0)} height={Math.max(box.h - 3, 0)}
          rx={r - 1.5}
          fill="none"
          stroke={state === 'done' ? GREEN : ROSE}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={perimeter}
          strokeDashoffset={perimeter}
          style={{ filter: `drop-shadow(0 0 6px ${state === 'done' ? GREEN : ROSE})` }}
        />
      </svg>

      {/* what it says once the order is away */}
      {state === 'done' && (
        <span
          id="co-done"
          className="absolute inset-0 flex items-center justify-center gap-2"
          style={{
            fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '14px',
            letterSpacing: '0.1em', textTransform: 'uppercase',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8.5 L6.5 12 L13 4.5" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {doneLabel}
        </span>
      )}

      {/* read out to assistive technology while the pill is only moving */}
      <span className="sr-only">{state === 'driving' ? busyLabel : ''}</span>
    </button>
  );
}
