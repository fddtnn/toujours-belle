import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import LuckyWheel from './LuckyWheel';
import { useLanguage, tl } from '../context/LanguageContext';

/* The wheel, offered once, after the welcome notice has been acknowledged -
 * never on top of it. Two messages at the same moment is one too many, and
 * the notice is the one that explains the shop.
 *
 * It is shown to a visitor who has never spun. Closing it without spinning
 * puts it away for this visit only: she may come back and play then, but she
 * is not asked twice in the same session. */

const PLAYED = 'tb-wheel';          // localStorage, written by LuckyWheel
const SKIPPED = 'tb-wheel-skipped'; // sessionStorage
const DELAY_MS = 900;

export default function WheelPopup() {
  const { lang, isRTL } = useLanguage();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    /* The shop's own pages are not a place to be offered a prize. */
    const path = window.location.hash.replace(/^#/, '');
    if (path.startsWith('/admin') || path.startsWith('/roue')) return;

    let played = false;
    let skipped = false;
    try {
      played = !!localStorage.getItem(PLAYED);
      skipped = sessionStorage.getItem(SKIPPED) === '1';
    } catch { /* blocked storage: treat as a first visit */ }
    if (played || skipped) return;

    let timer = 0;
    const show = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOpen(true), DELAY_MS);
    };

    /* The notice announces itself when it goes away; if it was already
       acknowledged earlier in this visit, nothing will fire, so check too. */
    const acked = (() => {
      try { return sessionStorage.getItem('tb-online-only-ack:' + lang) === '1'; }
      catch { return false; }
    })();
    if (acked) show();
    window.addEventListener('tb:notice-accepted', show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('tb:notice-accepted', show);
    };
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    try { sessionStorage.setItem(SKIPPED, '1'); } catch { /* nothing to do */ }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-8 overflow-y-auto"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)', direction: isRTL ? 'rtl' : 'ltr' }}
      onClick={close}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full my-auto"
        style={{
          maxWidth: '430px',
          backgroundColor: 'var(--tb-bg)',
          border: '1px solid var(--tb-border)',
          borderRadius: '24px',
          padding: '30px 22px 26px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          aria-label={tl(lang, { fr: 'Fermer', ar: 'إغلاق', en: 'Close', es: 'Cerrar', it: 'Chiudi', de: 'Schließen', tr: 'Kapat', ru: 'Закрыть' })}
          className="absolute flex items-center justify-center"
          style={{
            top: '12px', [isRTL ? 'left' : 'right']: '12px',
            width: '36px', height: '36px', borderRadius: '50%',
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--tb-text-muted)',
          }}
        >
          <X size={18} />
        </button>

        <LuckyWheel />
      </div>
    </div>
  );
}
