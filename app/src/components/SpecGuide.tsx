import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage, tl } from '../context/LanguageContext';
import { Ruler, Layers, Scan, X } from 'lucide-react';

/* "Which length do I actually want?" and "how thick is 180%?" are the two
   questions that stop a wig sale, and both are answered by a picture. They
   sit behind a link next to the buttons they explain rather than in the
   page, because someone who already knows should not have to scroll past a
   metre of chart to buy.

   The dialog is portalled to <body>: the product column it opens from is
   inside a stacking context, and a panel trapped there would sit under the
   page's own fixed controls. */

/* tl needs the French to fall back on, so the alt text demands it too. */
type Shot = { src: string; alt: { fr: string } & Record<string, string> };

const LENGTH_SHOTS: Shot[] = [
  {
    src: '/images/guides/longueurs-conversion.jpg',
    alt: {
      fr: 'Chaque longueur en pouces et en centimètres, montrée sur une silhouette',
      ar: 'كل طول بالبوصة وبالسنتيمتر، معروض على الجسم',
      en: 'Each length in inches and centimetres, shown on a figure',
    },
  },
  {
    src: '/images/guides/longueurs-types.jpg',
    alt: {
      fr: 'La même longueur sur cheveux lisses, ondulés, bouclés et crépus',
      ar: 'نفس الطول على الشعر الناعم والمموج والمجعد والأفرو',
      en: 'The same length on straight, wavy, curly and kinky hair',
    },
  },
];

const VOLUME_SHOTS: Shot[] = [
  {
    src: '/images/guides/densite-volume.jpg',
    alt: {
      fr: 'De 120% à 280% : la même perruque à chaque densité',
      ar: 'من 120% إلى 280%: نفس الباروكة عند كل كثافة',
      en: 'From 120% to 280%: the same wig at each density',
    },
  },
];

const CAP_SHOTS: Shot[] = [
  {
    src: '/images/guides/cap.jpeg',
    alt: {
      fr: 'Les six mesures de la tête : tour de tête, front à nuque, oreille à oreille devant et par-dessus, tempe à tempe par l’arrière, et la nuque',
      ar: 'قياسات الرأس الستة: المحيط، من الجبهة إلى الرقبة، من أذن لأذن أماماً ومن فوق، من صدغ لصدغ خلفاً، ومؤخرة العنق',
      en: 'The six head measurements: circumference, front to nape, ear to ear across the forehead and over the top, temple to temple round the back, and the nape',
    },
  },
];

const COPY = {
  length: {
    label: {
      fr: 'Guide des longueurs', ar: 'دليل الأطوال',
      tr: 'Uzunluk rehberi', ru: 'Гид по длине',
      de: 'Längen-Guide', en: 'Length guide',
      es: 'Guía de longitudes', it: 'Guida alle lunghezze',
    },
    note: {
      fr: 'La longueur se mesure cheveux lisses : ondulés, bouclés ou crépus, ils paraissent plus courts.',
      ar: 'يُقاس الطول والشعر مفرود: المموج والمجعد والأفرو يبدو أقصر.',
      tr: 'Uzunluk saç düz halde ölçülür: dalgalı, kıvırcık ve afro saç daha kısa görünür.',
      ru: 'Длина измеряется на выпрямленных волосах: волнистые и кудрявые кажутся короче.',
      de: 'Die Länge wird am glatten Haar gemessen: gewellt, lockig und kraus wirkt kürzer.',
      en: 'Length is measured on straight hair: wavy, curly and kinky hair looks shorter.',
      es: 'La longitud se mide con el pelo liso: ondulado, rizado y afro parece más corto.',
      it: 'La lunghezza si misura a capelli lisci: mossi, ricci e crespi sembrano più corti.',
    },
  },
  volume: {
    label: {
      fr: 'Guide de volume', ar: 'دليل الكثافة',
      tr: 'Yoğunluk rehberi', ru: 'Гид по густоте',
      de: 'Volumen-Guide', en: 'Volume guide',
      es: 'Guía de volumen', it: 'Guida al volume',
    },
    note: {
      fr: 'La densité désigne la quantité de cheveux sur la perruque. 180% est notre choix le plus courant.',
      ar: 'الكثافة تعني كمية الشعر في الباروكة. 180% هي الأكثر اختياراً عندنا.',
      tr: 'Yoğunluk, perukta bulunan saç miktarıdır. En çok seçilen 180%.',
      ru: 'Густота — это количество волос в парике. Чаще всего выбирают 180%.',
      de: 'Die Dichte ist die Haarmenge der Perücke. 180% wird am häufigsten gewählt.',
      en: 'Density is how much hair is on the wig. 180% is the most commonly chosen.',
      es: 'La densidad es la cantidad de pelo de la peluca. 180% es la más elegida.',
      it: 'La densità è la quantità di capelli della parrucca. 180% è la più scelta.',
    },
  },
  cap: {
    label: {
      fr: 'Guide des mesures', ar: 'دليل القياسات',
      tr: 'Ölçü rehberi', ru: 'Гид по замерам',
      de: 'Mess-Guide', en: 'Measurement guide',
      es: 'Guía de medidas', it: 'Guida alle misure',
    },
    note: {
      fr: 'Nos bonnets sont taille unique et conviennent à la plupart des têtes. Ces mesures servent au sur-mesure : écrivez-nous les vôtres sur WhatsApp.',
      ar: 'القبعات عندنا مقاس واحد يناسب معظم الرؤوس. هذه القياسات للتفصيل على الطلب: أرسليها لنا على واتساب.',
      tr: 'Bonelerimiz tek bedendir ve çoğu başa uyar. Bu ölçüler ısmarlama içindir: WhatsApp’tan gönderin.',
      ru: 'Наши шапочки универсального размера и подходят большинству. Эти замеры нужны для индивидуального пошива: пришлите их в WhatsApp.',
      de: 'Unsere Montur ist Einheitsgröße und passt den meisten. Diese Maße sind für Maßanfertigung: schicken Sie sie uns per WhatsApp.',
      en: 'Our caps are one size and fit most heads. These measurements are for made-to-measure orders: send us yours on WhatsApp.',
      es: 'Nuestras monturas son talla única y sirven para casi todas. Estas medidas son para encargos a medida: envíenoslas por WhatsApp.',
      it: 'Le nostre cuffie sono taglia unica e vanno bene a quasi tutte. Queste misure servono per il su misura: inviatecele su WhatsApp.',
    },
  },
} as const;

type Kind = 'length' | 'volume' | 'cap';

function Guide({ kind }: { kind: Kind }) {
  const { lang, isRTL } = useLanguage();
  const [open, setOpen] = useState(false);

  /* Escape closes it, and the page behind it does not scroll away under the
     dialog while it is up. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const copy = COPY[kind];
  const shots = kind === 'length' ? LENGTH_SHOTS : kind === 'volume' ? VOLUME_SHOTS : CAP_SHOTS;
  const label = tl(lang, copy.label);
  const Icon = kind === 'length' ? Ruler : kind === 'volume' ? Layers : Scan;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 transition-colors"
        style={{
          background: 'none',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          font: 'inherit',
          fontSize: '12px',
          fontWeight: 500,
          color: '#8a6a6a',
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
          flexDirection: isRTL ? 'row-reverse' : 'row',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#6d5151'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#8a6a6a'; }}
      >
        <Icon size={13} aria-hidden="true" />
        {label}
      </button>

      {open && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 flex items-start justify-center"
          style={{ zIndex: 300, backgroundColor: 'rgba(0,0,0,0.55)', padding: '16px' }}
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full rounded-xl overflow-hidden shadow-2xl"
            style={{
              maxWidth: '760px',
              maxHeight: 'calc(100vh - 32px)',
              backgroundColor: 'var(--tb-card)',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid var(--tb-border)', flexDirection: isRTL ? 'row-reverse' : 'row' }}
            >
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 400,
                  fontSize: '1.25rem',
                  color: 'var(--tb-text)',
                  margin: 0,
                }}
              >
                {label}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-full transition-colors hover:bg-[var(--tb-bg)]"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--tb-text)' }}
                aria-label={tl(lang, { fr: 'Fermer', ar: 'إغلاق' })}
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-4" style={{ display: 'grid', gap: '16px' }}>
              {shots.map((s) => (
                <img
                  key={s.src}
                  src={s.src}
                  alt={tl(lang, s.alt)}
                  className="w-full h-auto rounded-lg"
                  style={{ display: 'block' }}
                  /* A chart that fails to load should leave the note behind,
                     not a broken-image icon in the middle of the dialog. */
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ))}
              <p
                className="text-center"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)', margin: 0 }}
              >
                {tl(lang, copy.note)}
              </p>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

export function LengthGuide() {
  return <Guide kind="length" />;
}

export function VolumeGuide() {
  return <Guide kind="volume" />;
}

export function CapGuide() {
  return <Guide kind="cap" />;
}
