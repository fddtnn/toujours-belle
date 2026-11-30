import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { CURRENCIES, useCurrency, type Currency } from '../context/CurrencyContext';
import { useLanguage, tl } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

/* The nav bar already carries six controls, so three side-by-side currency
   buttons would push it over on a phone. One button showing the active code,
   opening a short list, keeps the row the same width. */

export default function CurrencySwitcher({ color }: { color?: string }) {
  const { currency, setCurrency, isConverted } = useCurrency();
  const { lang, isRTL } = useLanguage();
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

  const active = CURRENCIES.find((c) => c.code === currency)!;

  const pick = (code: Currency) => { setCurrency(code); setOpen(false); };

  return (
    <div ref={wrap} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${tl(lang, { fr: 'Devise', ar: 'العملة' })} : ${tl(lang, { fr: active.labelFr, ar: active.labelAr })}`}
        className="text-xs uppercase tracking-widest min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-[#d4a5a5] transition-colors duration-300"
        style={{ fontWeight: 500, color: color ?? 'var(--tb-text)', cursor: 'pointer' }}
      >
        {currency === 'TND' ? 'TND' : active.symbol}
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute rounded-xl shadow-xl overflow-hidden"
          style={{
            top: 'calc(100% + 6px)',
            [isRTL ? 'left' : 'right']: 0,
            zIndex: 200,
            minWidth: '184px',
            maxWidth: 'calc(100vw - 24px)',
            backgroundColor: isDark ? 'rgba(26,22,22,0.97)' : 'rgba(255,255,255,0.98)',
            backdropFilter: 'blur(14px)',
            border: `1px solid ${isDark ? '#2a2020' : '#f0e0e0'}`,
            textAlign: isRTL ? 'right' : 'left',
          }}
        >
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              role="option"
              aria-selected={c.code === currency}
              onClick={() => pick(c.code)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 transition-colors duration-200"
              style={{
                background: c.code === currency ? (isDark ? 'rgba(212,165,165,0.14)' : 'rgba(212,165,165,0.18)') : 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--tb-text)',
                fontSize: '13px',
                flexDirection: isRTL ? 'row-reverse' : 'row',
              }}
              onMouseEnter={(e) => {
                if (c.code !== currency) {
                  e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (c.code !== currency) e.currentTarget.style.background = 'none';
              }}
            >
              <span style={{ width: '22px', fontWeight: 600, color: 'var(--tb-accent-text)' }}>{c.symbol}</span>
              <span style={{ flex: 1, textAlign: isRTL ? 'right' : 'left' }}>{tl(lang, { fr: c.labelFr, ar: c.labelAr })}</span>
              {c.code === currency && <Check size={14} style={{ color: 'var(--tb-accent-text)' }} />}
            </button>
          ))}

          {/* A visitor paying in dinars should know the other two are a guide,
              not the amount they will be charged. */}
          <p
            className="px-3.5 py-2.5"
            style={{
              margin: 0,
              fontSize: '11px',
              lineHeight: 1.5,
              color: 'var(--tb-text-muted)',
              borderTop: `1px solid ${isDark ? '#2a2020' : '#f5e9e9'}`,
            }}
          >
            {isConverted
              ? tl(lang, {
                fr: 'Montants convertis à titre indicatif. Facturation en dinar tunisien.',
                ar: 'المبالغ المحوّلة للاستدلال فقط. الفاتورة بالدينار التونسي.',
              })
              : tl(lang, {
                fr: 'Taux de change mis à jour quotidiennement.',
                ar: 'أسعار الصرف تُحدَّث يومياً.',
              })}
          </p>
        </div>
      )}
    </div>
  );
}

/* The popover needs room to the side, which the phone nav does not have, so
   the mobile menu gets the three codes laid out in a row instead. */
export function CurrencyRow() {
  const { currency, setCurrency } = useCurrency();
  const { lang, isRTL } = useLanguage();

  return (
    <div style={{ textAlign: isRTL ? 'right' : 'left' }}>
      <p
        className="text-sm uppercase tracking-widest"
        style={{ fontWeight: 500, color: 'var(--tb-text)', letterSpacing: '0.1em', margin: '0 0 10px' }}
      >
        {tl(lang, { fr: 'Devise', ar: 'العملة' })}
      </p>
      <div className="flex gap-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        {CURRENCIES.map((c) => {
          const on = c.code === currency;
          return (
            <button
              key={c.code}
              onClick={() => setCurrency(c.code)}
              aria-pressed={on}
              aria-label={tl(lang, { fr: c.labelFr, ar: c.labelAr })}
              className="flex-1 rounded-lg transition-colors duration-200"
              style={{
                minHeight: '44px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: on ? 600 : 500,
                color: on ? 'var(--tb-accent-text)' : 'var(--tb-text)',
                backgroundColor: on ? 'rgba(212,165,165,0.18)' : 'transparent',
                border: `1px solid ${on ? 'var(--tb-accent-text)' : 'var(--tb-border)'}`,
              }}
            >
              {c.code === 'TND' ? 'TND' : `${c.symbol} ${c.code}`}
            </button>
          );
        })}
      </div>
    </div>
  );
}
