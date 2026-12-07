import { useMemo, useRef, useState } from 'react';
import { useLanguage, tl, type Phrase } from '../context/LanguageContext';
import { WHATSAPP } from './SocialLinks';

/* La Roue Toujours Belle - one spin per visitor, decided before the wheel
 * moves so the animation only shows a result that was already drawn.
 *
 * The odds live here, in one place, and they are deliberate: the hairpiece is
 * the house's most expensive prize, so it sits at 1%. Change a weight and the
 * slice widths follow - the wheel is drawn from this list, not hard-coded. */

export interface Prize {
  id: string;
  label: Phrase;
  /** Relative chance. The list does not have to add up to anything. */
  weight: number;
  /** A losing slice is drawn flat and gets no claim button. */
  blank?: boolean;
}

export const PRIZES: Prize[] = [
  {
    id: 'none-1',
    weight: 20,
    blank: true,
    label: {
      fr: 'Pas de chance cette fois', ar: 'حظ أوفر المرة القادمة',
      en: 'Better luck next time', es: 'Más suerte la próxima',
      it: 'Sarà per la prossima', de: 'Nächstes Mal mehr Glück',
      tr: 'Bir dahaki sefere', ru: 'В следующий раз повезёт',
    },
  },
  {
    id: 'coupon-5',
    weight: 25,
    label: {
      fr: 'Coupon −5 %', ar: 'كوبون خصم ٥٪',
      en: '5% coupon', es: 'Cupón del 5 %',
      it: 'Coupon −5 %', de: '5 % Gutschein',
      tr: '%5 kupon', ru: 'Купон −5 %',
    },
  },
  {
    id: 'brush',
    weight: 13,
    label: {
      fr: 'Brosse offerte', ar: 'فرشاة مجاناً',
      en: 'Free brush', es: 'Cepillo gratis',
      it: 'Spazzola in regalo', de: 'Gratis Bürste',
      tr: 'Hediye fırça', ru: 'Расчёска в подарок',
    },
  },
  {
    id: 'accessory',
    weight: 5,
    label: {
      fr: 'Accessoire offert', ar: 'إكسسوار مجاناً',
      en: 'Free hair accessory', es: 'Accesorio gratis',
      it: 'Accessorio in regalo', de: 'Gratis Accessoire',
      tr: 'Hediye aksesuar', ru: 'Аксессуар в подарок',
    },
  },
  {
    id: 'none-2',
    weight: 20,
    blank: true,
    label: {
      fr: 'Pas de chance cette fois', ar: 'حظ أوفر المرة القادمة',
      en: 'Better luck next time', es: 'Más suerte la próxima',
      it: 'Sarà per la prossima', de: 'Nächstes Mal mehr Glück',
      tr: 'Bir dahaki sefere', ru: 'В следующий раз повезёт',
    },
  },
  {
    id: 'care',
    weight: 10,
    label: {
      fr: 'Soin capillaire offert', ar: 'منتج عناية مجاناً',
      en: 'Free hair care product', es: 'Producto de cuidado gratis',
      it: 'Prodotto per capelli in regalo', de: 'Gratis Haarpflege',
      tr: 'Hediye saç bakımı', ru: 'Уход для волос в подарок',
    },
  },
  {
    id: 'mystery',
    weight: 6,
    label: {
      fr: 'Boîte mystère', ar: 'صندوق المفاجآت',
      en: 'Mystery gift box', es: 'Caja misteriosa',
      it: 'Box misteriosa', de: 'Überraschungsbox',
      tr: 'Sürpriz kutu', ru: 'Коробка-сюрприз',
    },
  },
  {
    id: 'hairpiece',
    weight: 1,
    label: {
      fr: 'Postiche offert', ar: 'قطعة شعر مجاناً',
      en: 'Free hairpiece', es: 'Postizo gratis',
      it: 'Posticcio in regalo', de: 'Gratis Haarteil',
      tr: 'Hediye postiş', ru: 'Накладная прядь в подарок',
    },
  },
];

const STORE_KEY = 'tb-wheel';
const SPIN_MS = 5200;

/* Two alternating golds, with the losing slices a shade darker so the wheel
   reads at a glance without saying "you lost" in colour. */
const FILL_A = '#3a1a2a';
const FILL_B = '#6b3a4a';
const FILL_BLANK = '#2a1620';
const RIM = '#d4a5a5';

function pick(prizes: Prize[]): number {
  const total = prizes.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < prizes.length; i++) {
    r -= prizes[i].weight;
    if (r <= 0) return i;
  }
  return prizes.length - 1;
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

export interface LuckyWheelProps {
  /** Lets the demo page spin again; the real thing leaves this off. */
  allowReplay?: boolean;
  prizes?: Prize[];
}

export default function LuckyWheel({ allowReplay = false, prizes = PRIZES }: LuckyWheelProps) {
  const { lang, isRTL } = useLanguage();
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Prize | null>(null);
  const [used, setUsed] = useState(() => {
    try { return !allowReplay && !!localStorage.getItem(STORE_KEY); } catch { return false; }
  });
  const timer = useRef<number | null>(null);

  const slices = useMemo(() => {
    const step = (Math.PI * 2) / prizes.length;
    return prizes.map((p, i) => ({
      prize: p,
      /* -90deg so slice 0 starts at the top, where the pointer is */
      a0: i * step - Math.PI / 2,
      a1: (i + 1) * step - Math.PI / 2,
      mid: (i + 0.5) * step,
    }));
  }, [prizes]);

  const spin = () => {
    if (spinning || used) return;
    const idx = pick(prizes);
    const step = 360 / prizes.length;
    /* land anywhere inside the slice but never on a border */
    const jitter = (Math.random() - 0.5) * step * 0.6;
    const target = 360 * 6 - (idx * step + step / 2 + jitter);
    setSpinning(true);
    setResult(null);
    setAngle((a) => a - (a % 360) + target);
    timer.current = window.setTimeout(() => {
      setSpinning(false);
      setResult(prizes[idx]);
      if (!allowReplay) {
        try { localStorage.setItem(STORE_KEY, prizes[idx].id); } catch { /* private mode */ }
        setUsed(true);
      }
    }, SPIN_MS);
  };

  const reset = () => {
    if (timer.current) window.clearTimeout(timer.current);
    try { localStorage.removeItem(STORE_KEY); } catch { /* private mode */ }
    setUsed(false);
    setResult(null);
    setSpinning(false);
  };

  const t = {
    title: tl(lang, {
      fr: 'La Roue Toujours Belle', ar: 'عجلة الحظ',
      en: 'The Toujours Belle Wheel', es: 'La Ruleta Toujours Belle',
      it: 'La Ruota Toujours Belle', de: 'Das Toujours-Belle-Rad',
      tr: 'Toujours Belle Çarkı', ru: 'Колесо Toujours Belle',
    }),
    sub: tl(lang, {
      fr: 'Un tour par personne. Tentez votre chance !',
      ar: 'لفة واحدة لكل زائرة. جرّبي حظك!',
      en: 'One spin per person. Try your luck!',
      es: '¡Un giro por persona. Prueba suerte!',
      it: 'Un giro a testa. Tenta la fortuna!',
      de: 'Eine Drehung pro Person. Viel Glück!',
      tr: 'Kişi başı bir çevirme. Şansınızı deneyin!',
      ru: 'Одно вращение на человека. Испытайте удачу!',
    }),
    spin: tl(lang, {
      fr: 'Tourner', ar: 'أديري العجلة', en: 'Spin', es: 'Girar',
      it: 'Gira', de: 'Drehen', tr: 'Çevir', ru: 'Крутить',
    }),
    spinning: tl(lang, {
      fr: 'La roue tourne…', ar: 'العجلة تدور…', en: 'Spinning…',
      es: 'Girando…', it: 'Gira…', de: 'Dreht…',
      tr: 'Dönüyor…', ru: 'Крутится…',
    }),
    won: tl(lang, {
      fr: 'Vous avez gagné', ar: 'لقد ربحتِ', en: 'You won',
      es: 'Has ganado', it: 'Hai vinto', de: 'Sie haben gewonnen',
      tr: 'Kazandınız', ru: 'Вы выиграли',
    }),
    claim: tl(lang, {
      fr: 'Récupérer sur WhatsApp', ar: 'استلمي عبر واتساب',
      en: 'Claim on WhatsApp', es: 'Reclamar por WhatsApp',
      it: 'Richiedi su WhatsApp', de: 'Per WhatsApp einlösen',
      tr: "WhatsApp'tan al", ru: 'Получить в WhatsApp',
    }),
    nextTime: tl(lang, {
      fr: 'Revenez tenter votre chance après votre prochaine commande.',
      ar: 'عودي لتجربة حظك بعد طلبك القادم.',
      en: 'Come back and try again after your next order.',
      es: 'Vuelve a intentarlo tras tu próximo pedido.',
      it: 'Riprova dopo il prossimo ordine.',
      de: 'Versuchen Sie es nach Ihrer nächsten Bestellung erneut.',
      tr: 'Bir sonraki siparişinizden sonra tekrar deneyin.',
      ru: 'Попробуйте снова после следующего заказа.',
    }),
    already: tl(lang, {
      fr: 'Vous avez déjà joué.', ar: 'لقد لعبتِ من قبل.',
      en: 'You have already played.', es: 'Ya has jugado.',
      it: 'Hai già giocato.', de: 'Sie haben bereits gespielt.',
      tr: 'Zaten oynadınız.', ru: 'Вы уже играли.',
    }),
  };

  const waHref = result && !result.blank
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
        tl(lang, {
          fr: 'Bonjour Toujours Belle ! J’ai gagné à la roue : ',
          ar: 'مرحباً Toujours Belle! ربحت في عجلة الحظ: ',
          en: 'Hello Toujours Belle! I won on the wheel: ',
        }) + tl(lang, result.label),
      )}`
    : '#';

  const R = 160;

  return (
    <div
      className="flex flex-col items-center text-center"
      style={{ direction: isRTL ? 'rtl' : 'ltr' }}
    >
      <h2
        style={{
          fontFamily: "'Playfair Display', serif", fontWeight: 400,
          fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', color: 'var(--tb-text)',
        }}
      >
        {t.title}
      </h2>
      <p
        className="mt-2 mb-7"
        style={{
          fontFamily: "'Inter', sans-serif", fontSize: '14px',
          color: 'var(--tb-text-secondary)',
        }}
      >
        {t.sub}
      </p>

      <div className="relative" style={{ width: 'min(92vw, 360px)' }}>
        {/* pointer */}
        <div
          className="absolute left-1/2 z-10"
          style={{
            top: '-6px', transform: 'translateX(-50%)',
            width: 0, height: 0,
            borderLeft: '13px solid transparent',
            borderRight: '13px solid transparent',
            borderTop: `24px solid ${RIM}`,
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))',
          }}
        />
        <svg
          viewBox="0 0 340 340"
          style={{
            width: '100%', height: 'auto', display: 'block',
            transform: `rotate(${angle}deg)`,
            transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.17, 0.67, 0.12, 1)` : 'none',
            filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.28))',
          }}
          aria-hidden="true"
        >
          <circle cx="170" cy="170" r={R + 8} fill={RIM} />
          {slices.map((s, i) => (
            <path
              key={s.prize.id + i}
              d={arc(170, 170, R, s.a0, s.a1)}
              fill={s.prize.blank ? FILL_BLANK : i % 2 === 0 ? FILL_A : FILL_B}
              stroke={RIM}
              strokeWidth="1.5"
            />
          ))}
          {slices.map((s, i) => {
            /* the label sits at the top of the wheel and is turned down into
               its own slice; past the halfway mark it is flipped so it is
               never read upside down */
            const deg = (s.mid * 180) / Math.PI;
            const flipped = deg > 90 && deg < 270;
            const words = tl(lang, s.prize.label).split(' ');
            /* two short lines rather than one long one, so the longest
               label still clears the hub */
            const mid = Math.ceil(words.length / 2);
            const l1 = words.slice(0, mid).join(' ');
            const l2 = words.slice(mid).join(' ');
            return (
              <g key={'t' + i} transform={`rotate(${deg + (flipped ? 180 : 0)} 170 170)`}>
                <text
                  x="170"
                  y={flipped ? 276 : 64}
                  textAnchor="middle"
                  style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '11px',
                    fontWeight: 600, fill: s.prize.blank ? 'rgba(255,255,255,0.55)' : '#faf6f4',
                    letterSpacing: '0.01em',
                  }}
                >
                  <tspan x="170" dy="0">{l1}</tspan>
                  {l2 && <tspan x="170" dy="13">{l2}</tspan>}
                </text>
              </g>
            );
          })}
        </svg>

        {/* The hub stays still while the wheel turns under it. */}
        <div
          className="absolute left-1/2 top-1/2 flex flex-col items-center justify-center pointer-events-none"
          style={{
            width: '20%', aspectRatio: '1', borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: '#3a1a2a', border: `4px solid ${RIM}`,
          }}
        >
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(12px, 3.6vw, 17px)', color: RIM, lineHeight: 1 }}>
            TB
          </span>
          <span
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: 'clamp(5px, 1.5vw, 7px)',
              color: RIM, letterSpacing: '0.18em', marginTop: '2px',
            }}
          >
            TOUJOURS
          </span>
        </div>
      </div>

      <button
        onClick={spin}
        disabled={spinning || used}
        className="mt-8 min-h-[48px]"
        style={{
          padding: '14px 44px', borderRadius: '999px', border: 'none',
          backgroundColor: spinning || used ? 'var(--tb-surface)' : '#3a1a2a',
          color: spinning || used ? 'var(--tb-text-muted)' : '#faf6f4',
          fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '13px',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          cursor: spinning || used ? 'default' : 'pointer',
          transition: 'background-color 0.3s ease',
        }}
      >
        {spinning ? t.spinning : used && !result ? t.already : t.spin}
      </button>

      {result && (
        <div
          className="mt-7 w-full"
          style={{
            maxWidth: '360px',
            backgroundColor: 'var(--tb-surface)',
            border: '1px solid var(--tb-border)',
            borderRadius: '18px', padding: '22px',
          }}
        >
          {result.blank ? (
            <>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '19px', color: 'var(--tb-text)' }}>
                {tl(lang, result.label)}
              </p>
              <p className="mt-2" style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', lineHeight: 1.6, color: 'var(--tb-text-muted)' }}>
                {t.nextTime}
              </p>
            </>
          ) : (
            <>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--tb-text-muted)' }}>
                {t.won}
              </p>
              <p className="mt-2" style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: 'var(--tb-accent-text)' }}>
                {tl(lang, result.label)}
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-5"
                style={{
                  padding: '12px 26px', borderRadius: '10px', backgroundColor: 'var(--tb-text)',
                  color: 'var(--tb-bg)', fontFamily: "'Inter', sans-serif", fontWeight: 500,
                  fontSize: '12px', letterSpacing: '0.09em', textTransform: 'uppercase',
                  textDecoration: 'none',
                }}
              >
                {t.claim}
              </a>
            </>
          )}
        </div>
      )}

      {allowReplay && (
        <button
          onClick={reset}
          className="mt-5"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: "'Inter', sans-serif", fontSize: '12px',
            color: 'var(--tb-text-muted)', textDecoration: 'underline',
          }}
        >
          reset
        </button>
      )}
    </div>
  );
}
