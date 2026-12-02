import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { LANGS, useLanguage, type Lang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

/* Five languages is too many for a toggle, so the button shows the current
   one and opens the list - the same shape as the currency control beside it. */

export default function LanguageSwitcher({ color }: { color?: string }) {
  const { lang, setLang, isRTL } = useLanguage();
  const { isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const active = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  const pick = (code: Lang) => { setLang(code); setOpen(false); };

  return (
    <div ref={wrap} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Langue : ${active.label}`}
        className="text-xs uppercase tracking-widest min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-[#d4a5a5] transition-colors duration-300"
        style={{ fontWeight: 500, color: color ?? 'var(--tb-text)', cursor: 'pointer' }}
      >
        {active.short}
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute rounded-xl shadow-xl overflow-hidden"
          style={{
            top: 'calc(100% + 6px)',
            [isRTL ? 'left' : 'right']: 0,
            zIndex: 200,
            minWidth: '176px',
            maxWidth: 'calc(100vw - 24px)',
            backgroundColor: isDark ? 'rgba(26,22,22,0.97)' : 'rgba(255,255,255,0.98)',
            backdropFilter: 'blur(14px)',
            border: `1px solid ${isDark ? '#2a2020' : '#f0e0e0'}`,
          }}
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              role="option"
              aria-selected={l.code === lang}
              onClick={() => pick(l.code)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 transition-colors duration-200"
              style={{
                background: l.code === lang ? (isDark ? 'rgba(212,165,165,0.14)' : 'rgba(212,165,165,0.18)') : 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--tb-text)',
                fontSize: '13px',
                flexDirection: isRTL ? 'row-reverse' : 'row',
              }}
              onMouseEnter={(e) => {
                if (l.code !== lang) {
                  e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (l.code !== lang) e.currentTarget.style.background = 'none';
              }}
            >
              <span style={{ width: '26px', fontWeight: 600, fontSize: '11px', letterSpacing: '0.06em', color: 'var(--tb-accent-text)' }}>
                {l.short}
              </span>
              {/* Each name is written in its own language, which is how a
                  visitor finds theirs without reading the others. */}
              <span
                style={{ flex: 1, textAlign: l.rtl ? 'right' : 'left' }}
                dir={l.rtl ? 'rtl' : 'ltr'}
              >
                {l.label}
              </span>
              {l.code === lang && <Check size={14} style={{ color: 'var(--tb-accent-text)' }} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* For the phone menu, where a popover has nowhere to go. */
export function LanguageRow() {
  const { lang, setLang, isRTL, t } = useLanguage();

  return (
    <div style={{ textAlign: isRTL ? 'right' : 'left' }}>
      <p
        className="text-sm uppercase tracking-widest"
        style={{ fontWeight: 500, color: 'var(--tb-text)', letterSpacing: '0.1em', margin: '0 0 10px' }}
      >
        {t({ fr: 'Langue', ar: 'اللغة', tr: 'Dil', ru: 'Язык', de: 'Sprache', en: 'Language', es: 'Idioma', it: 'Lingua' })}
      </p>
      <div className="flex flex-wrap gap-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        {LANGS.map((l) => {
          const on = l.code === lang;
          return (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              aria-pressed={on}
              aria-label={l.label}
              className="rounded-lg transition-colors duration-200"
              style={{
                minWidth: '52px',
                minHeight: '44px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: on ? 600 : 500,
                letterSpacing: '0.06em',
                color: on ? 'var(--tb-accent-text)' : 'var(--tb-text)',
                backgroundColor: on ? 'rgba(212,165,165,0.18)' : 'transparent',
                border: `1px solid ${on ? 'var(--tb-accent-text)' : 'var(--tb-border)'}`,
              }}
            >
              {l.short}
            </button>
          );
        })}
      </div>
    </div>
  );
}
