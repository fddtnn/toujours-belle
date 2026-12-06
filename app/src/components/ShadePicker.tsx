import { useState } from 'react';
import { Check } from 'lucide-react';
import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { shadeCategories, shadeLabel, type Shade } from '../data/shades';

/* The whole colour chart, under the product's photos. The customer opens a
   family, picks a shade, and the shade's name and code travel with the order
   so the salon knows exactly which one to make.

   Picking is optional: with nothing chosen the wig is made in the colour of
   the photo, which is what the line says. */

interface Props {
  value: Shade | null;
  onChange: (s: Shade | null) => void;
}

export default function ShadePicker({ value, onChange }: Props) {
  const { lang, isRTL } = useLanguage();
  const { price: money } = useCurrency();
  const [openCat, setOpenCat] = useState(shadeCategories[1].id);

  /* Some shades cost the salon more to make, so they carry a supplement.
     It is written on the swatch before she picks, not sprung on her at
     the till. */
  const supp = (s: Shade) => (s.surcharge ? `+${money(s.surcharge)}` : '');

  const current = shadeCategories.find((c) => c.id === openCat) || shadeCategories[0];

  const title = tl(lang, {
    fr: 'Choisissez votre couleur',
    ar: 'اختاري لونك',
    en: 'Choose your colour',
    es: 'Elige tu color',
    it: 'Scegli il tuo colore',
    de: 'Wählen Sie Ihre Farbe',
    tr: 'Renginizi seçin',
    ru: 'Выберите свой цвет',
  });

  const none = tl(lang, {
    fr: 'Aucune couleur choisie — la teinte de la photo',
    ar: 'لم يتم اختيار لون — لون الصورة',
    en: 'No colour chosen — the shade in the photo',
    es: 'Sin color elegido — el tono de la foto',
    it: 'Nessun colore scelto — la tonalità della foto',
    de: 'Keine Farbe gewählt — der Ton auf dem Foto',
    tr: 'Renk seçilmedi — fotoğraftaki ton',
    ru: 'Цвет не выбран — оттенок с фото',
  });

  const clear = tl(lang, {
    fr: 'Effacer', ar: 'مسح', en: 'Clear', es: 'Borrar', it: 'Cancella',
    de: 'Löschen', tr: 'Temizle',
    ru: 'Сбросить',
  });

  return (
    <div className="mt-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex items-baseline justify-between gap-3 mb-3 flex-wrap">
        <p className="text-sm font-medium" style={{ color: 'var(--tb-text)', margin: 0 }}>{title}</p>
        {value ? (
          <button
            onClick={() => onChange(null)}
            className="text-xs underline cursor-pointer"
            style={{ color: '#888', background: 'none', border: 'none' }}
          >
            {clear}
          </button>
        ) : null}
      </div>

      {/* what is currently chosen, in words */}
      <p className="text-sm mb-4" style={{ color: value ? 'var(--tb-tint-text)' : '#888' }}>
        {value
          ? `${tl(lang, { fr: value.nameFr, ar: value.nameAr })}${value.code && value.code !== '—' ? ` (${value.code})` : ''}${value.surcharge ? `  ${supp(value)}` : ''}`
          : none}
      </p>

      {/* the eight families */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {shadeCategories.map((c) => (
          <button
            key={c.id}
            onClick={() => setOpenCat(c.id)}
            className="px-3 py-1.5 text-xs border transition-all cursor-pointer rounded-full"
            style={{
              borderColor: openCat === c.id ? '#d4a5a5' : 'var(--tb-border)',
              backgroundColor: openCat === c.id ? 'var(--tb-tint)' : 'var(--tb-card)',
              color: openCat === c.id ? 'var(--tb-tint-text)' : 'var(--tb-text)',
              fontWeight: openCat === c.id ? 500 : 400,
            }}
          >
            {tl(lang, { fr: c.labelFr, ar: c.labelAr })}
          </button>
        ))}
      </div>

      {/* the shades of the open family */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {current.shades.map((s) => {
          const on = value?.nameFr === s.nameFr && value?.code === s.code;
          return (
            <button
              key={`${s.nameFr}-${s.code}`}
              onClick={() => onChange(on ? null : s)}
              title={shadeLabel(s)}
              className="text-left cursor-pointer rounded-lg overflow-hidden transition-all"
              style={{
                border: on ? '2px solid #d4a5a5' : '1px solid var(--tb-border)',
                backgroundColor: 'var(--tb-card)',
                padding: on ? 0 : '1px',
              }}
            >
              <div className="relative w-full" style={{ aspectRatio: '1 / 1', backgroundColor: s.hex }}>
                {s.image ? (
                  <img
                    src={s.image}
                    alt={shadeLabel(s)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : null}
                {on ? (
                  <span
                    className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: '#d4a5a5' }}
                  >
                    <Check size={12} color="#fff" />
                  </span>
                ) : null}
              </div>
              <div className="px-2 py-1.5">
                <p className="text-[11px] leading-tight" style={{ color: 'var(--tb-text)', margin: 0 }}>
                  {tl(lang, { fr: s.nameFr, ar: s.nameAr })}
                </p>
                {/* the fantasy shades carry no supplier code, so nothing is
                    printed for them rather than a bare dash */}
                {s.code && s.code !== '—' ? (
                  <p className="text-[11px] leading-tight" style={{ color: '#888', margin: 0 }}>
                    {s.code}
                  </p>
                ) : null}
                {s.surcharge ? (
                  <p className="text-[11px] leading-tight" style={{ color: '#d4a5a5', margin: 0, fontWeight: 500 }}>
                    {supp(s)}
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
