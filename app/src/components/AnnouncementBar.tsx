import { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { useLanguage, type Phrase } from '../context/LanguageContext';

/* These five were hard-coded French and stayed French in every language,
   Arabic included. */
const messages: Phrase[] = [
  { fr: 'Essayage Virtuel IA Offert', ar: 'تجربة افتراضية مجانية بالذكاء الاصطناعي', tr: 'Ücretsiz yapay zekâ ile sanal deneme', ru: 'Бесплатная виртуальная ИИ-примерка', de: 'Kostenlose virtuelle KI-Anprobe', en: 'Free AI virtual try-on' },
  { fr: 'Paiement par Facilité Sans Intérêt', ar: 'دفع بالتقسيط بدون فوائد', tr: 'Faizsiz taksitle ödeme', ru: 'Рассрочка без процентов', de: 'Ratenzahlung ohne Zinsen', en: 'Interest-free instalments' },
  { fr: 'Livraison Rapide dans Toute la Tunisie', ar: 'توصيل سريع إلى كل تونس', tr: 'Tüm Tünus’a hızlı teslimat', ru: 'Быстрая доставка по всему Тунису', de: 'Schnelle Lieferung in ganz Tunesien', en: 'Fast delivery across Tunisia' },
  { fr: 'Livraison Internationale Disponible', ar: 'الشحن الدولي متاح', tr: 'Uluslararası gönderim mevcut', ru: 'Доступна международная доставка', de: 'Internationaler Versand verfügbar', en: 'International shipping available' },
  { fr: 'Accompagnement Personnalisé par Expert', ar: 'مرافقة شخصية من خبيرة', tr: 'Uzman eşliğinde kişiye özel destek', ru: 'Персональное сопровождение эксперта', de: 'Persönliche Begleitung durch eine Expertin', en: 'Personal guidance from an expert' },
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
