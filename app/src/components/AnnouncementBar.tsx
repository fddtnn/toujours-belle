import { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { useLanguage, type Phrase } from '../context/LanguageContext';

/* These were hard-coded French and stayed French in every language,
   Arabic included. */
const messages: Phrase[] = [
  { fr: 'Paiement par Facilité Sans Intérêt', ar: 'دفع بالتقسيط بدون فوائد', tr: 'Faizsiz taksitle ödeme', ru: 'Рассрочка без процентов', de: 'Ratenzahlung ohne Zinsen', en: 'Interest-free instalments', es: 'Pago a plazos sin intereses', it: 'Pagamento a rate senza interessi' },
  { fr: 'Livraison Rapide dans Toute la Tunisie', ar: 'توصيل سريع إلى كل تونس', tr: 'Tüm Tünus’a hızlı teslimat', ru: 'Быстрая доставка по всему Тунису', de: 'Schnelle Lieferung in ganz Tunesien', en: 'Fast delivery across Tunisia', es: 'Envío rápido a toda Túnez', it: 'Spedizione rapida in tutta la Tunisia' },
  { fr: 'Livraison Internationale Disponible', ar: 'الشحن الدولي متاح', tr: 'Uluslararası gönderim mevcut', ru: 'Доступна международная доставка', de: 'Internationaler Versand verfügbar', en: 'International shipping available', es: 'Envío internacional disponible', it: 'Spedizione internazionale disponibile' },
  { fr: 'Remise spéciale pour raisons médicales', ar: 'خصم خاص للحالات الطبية', tr: 'Tıbbi durumlar için özel indirim', ru: 'Специальная скидка по медицинским показаниям', de: 'Sonderrabatt aus medizinischen Gründen', en: 'Special discount for medical reasons', es: 'Descuento especial por motivos médicos', it: 'Sconto speciale per motivi medici' },
  { fr: 'Accompagnement Personnalisé par Expert', ar: 'مرافقة شخصية من خبيرة', tr: 'Uzman eşliğinde kişiye özel destek', ru: 'Персональное сопровождение эксперта', de: 'Persönliche Begleitung durch eine Expertin', en: 'Personal guidance from an expert', es: 'Acompañamiento personal de una experta', it: 'Accompagnamento personale di un\u2019esperta' },
];

export default function AnnouncementBar() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('announcement-dismissed');
    if (dismissed) setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % messages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [visible]);

  const handleDismiss = useCallback(() => {
    setVisible(false);
    sessionStorage.setItem('announcement-dismissed', 'true');
  }, []);

  if (!visible) return null;

  return (
    <div className="relative w-full flex items-center justify-center" style={{ height: '40px', backgroundColor: 'var(--tb-text)', zIndex: 110 }}>
      <p className="text-center px-12" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--tb-bg)', transition: 'opacity 0.5s ease' }}>
        {t(messages[current])}
      </p>
      <button onClick={handleDismiss} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:opacity-70 transition-opacity" style={{ color: 'var(--tb-bg)' }} aria-label="Fermer">
        <X size={14} />
      </button>
    </div>
  );
}
