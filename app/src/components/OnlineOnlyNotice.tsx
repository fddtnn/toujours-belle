import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe, UserCheck, Truck } from 'lucide-react';

/* What a visitor meets first: the shop is online, and there is someone to
   guide them through it.

   It only goes away on the button - no backdrop click, no Escape - because a
   visitor who dismisses it by accident is the one who later looks for an
   address that does not exist. Shown once per visit, not once ever: someone
   who comes back a month later needs telling again.

   These strings carry all six languages inline rather than going through the
   shared dictionary, because they exist only in this component. */
const SEEN = 'tb-online-only-ack';

export default function OnlineOnlyNotice() {
  const { t, isRTL, lang } = useLanguage();
  const [open, setOpen] = useState(false);

  /* Acknowledged per language, not once per visit. The site opens in French,
     so someone who switches afterwards had already dismissed this in a
     language they may not read. */
  useEffect(() => {
    let acked = false;
    try {
      acked = sessionStorage.getItem(SEEN + ':' + lang) === '1';
    } catch {
      /* private window, blocked storage: show it rather than swallow it */
    }
    setOpen(!acked);
  }, [lang]);

  /* Nothing behind it should scroll while it is up. */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;

  const accept = () => {
    try { sessionStorage.setItem(SEEN + ':' + lang, '1'); } catch { /* nothing to do */ }
    setOpen(false);
    /* the prize wheel waits for this rather than stacking on top of us */
    window.dispatchEvent(new Event('tb:notice-accepted'));
  };

  const points = [
    {
      icon: UserCheck,
      fr: 'Accompagnement personnalisé',
      ar: 'مرافقة شخصية',
      tr: 'Kişiye özel destek',
      ru: 'Персональное сопровождение',
      de: 'Persönliche Begleitung',
      en: 'Personal guidance',
      es: 'Acompañamiento personalizado',
      it: 'Supporto personalizzato',
      subFr: 'À travers une consultation avec nos experts.',
      subAr: 'من خلال استشارة مع خبيراتنا.',
      subTr: 'Uzmanlarımızla yapılan bir danışmanlık ile.',
      subRu: 'Через консультацию с нашими экспертами.',
      subDe: 'Über eine Beratung mit unseren Expertinnen.',
      subEn: 'Through a consultation with our experts.',
      subEs: 'A través de una asesoría con nuestras expertas.',
      subIt: 'Attraverso una consulenza con le nostre esperte.',
    },
    {
      icon: Globe,
      fr: 'Vente exclusivement en ligne',
      ar: 'البيع أونلاين حصرياً',
      tr: 'Yalnızca online satış',
      ru: 'Продажи только онлайн',
      de: 'Verkauf ausschließlich online',
      en: 'Online sales only',
      es: 'Venta exclusivamente en línea',
      it: 'Vendita esclusivamente online',
      subFr: 'Commandez facilement via notre site.',
      subAr: 'اطلبي بسهولة عبر موقعنا.',
      subTr: 'Sitemizden kolayca sipariş verin.',
      subRu: 'Заказывайте легко на нашем сайте.',
      subDe: 'Bestellen Sie bequem über unsere Website.',
      subEn: 'Order easily through our site.',
      subEs: 'Pida fácilmente desde nuestra web.',
      subIt: 'Ordini facilmente dal nostro sito.',
    },
    {
      icon: Truck,
      fr: 'Livraison à domicile',
      ar: 'التوصيل إلى باب بيتكِ',
      tr: 'Adrese teslimat',
      ru: 'Доставка на дом',
      de: 'Lieferung nach Hause',
      en: 'Delivery to your door',
      es: 'Entrega a domicilio',
      it: 'Consegna a domicilio',
      subFr: 'Recevez votre commande chez vous, en Tunisie et à l’international.',
      subAr: 'يصلكِ طلبكِ إلى بيتكِ، داخل تونس وخارجها.',
      subTr: 'Siparişinizi evinizde teslim alın — Tünus’ta ve yurt dışında.',
      subRu: 'Получайте заказ дома — в Тунисе и за рубежом.',
      subDe: 'Erhalten Sie Ihre Bestellung zu Hause, in Tunesien und international.',
      subEn: 'Receive your order at home, in Tunisia and internationally.',
      subEs: 'Reciba su pedido en casa, en Túnez y en el extranjero.',
      subIt: 'Riceva il suo ordine a casa, in Tunisia e all’estero.',
    },
  ];
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 400 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-only-title"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: 'rgba(20, 14, 14, 0.62)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        }}
      />

      <div
        className="tb-login-card tb-notice-pop relative w-full"
        style={{ maxWidth: '440px', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div className="px-8 pt-10 pb-8 text-center">
          <img
            src="/images/tb-logo.png"
            alt="Toujours Belle"
            className="tb-logo-adapt"
            style={{ height: '64px', width: 'auto', objectFit: 'contain', margin: '0 auto 18px' }}
          />

          <p
            style={{
              fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '11px',
              letterSpacing: '0.16em', textTransform: 'uppercase',
              color: 'var(--tb-accent-text)', marginBottom: '10px',
            }}
          >
            {t({
              fr: 'Bienvenue',
              ar: 'أهلاً بكِ',
              tr: 'Hoş geldiniz',
              ru: 'Добро пожаловать',
              de: 'Willkommen',
              en: 'Welcome',
              es: 'Bienvenida',
              it: 'Benvenuta',
            })}
          </p>

          <h2
            id="online-only-title"
            style={{
              fontFamily: "'Playfair Display', serif", fontWeight: 400,
              fontSize: 'clamp(1.6rem, 5vw, 2rem)', lineHeight: 1.2,
              color: 'var(--tb-text)', marginBottom: '10px',
            }}
          >
            {t({
              fr: 'L’élégance de Toujours Belle, où que vous soyez',
              ar: 'أناقة توجور بيل، أينما كنتِ',
              tr: 'Nerede olursanız olun, Toujours Belle zarafeti',
              ru: 'Элегантность Toujours Belle, где бы вы ни были',
              de: 'Die Eleganz von Toujours Belle, wo immer Sie sind',
              en: 'The elegance of Toujours Belle, wherever you are',
              es: 'La elegancia de Toujours Belle, esté donde esté',
              it: 'L’eleganza di Toujours Belle, ovunque lei sia',
            })}
          </h2>

          <p
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: '14.5px', lineHeight: 1.7,
              color: 'var(--tb-text-secondary)', maxWidth: '36ch', margin: '0 auto',
            }}
          >
            {t({
              fr: 'Une expérience personnalisée, entièrement en ligne.',
              ar: 'تجربة شخصية، أونلاين بالكامل.',
              tr: 'Tamamen online, kişiye özel bir deneyim.',
              ru: 'Персональный опыт, полностью онлайн.',
              de: 'Ein persönliches Erlebnis, vollständig online.',
              en: 'A personal experience, entirely online.',
              es: 'Una experiencia personalizada, totalmente en línea.',
              it: 'Un’esperienza personalizzata, interamente online.',
            })}
          </p>
        </div>

        <div className="px-8 pb-2">
          <ul className="space-y-3">
            {points.map((p) => {
              const Icon = p.icon;
              return (
              <li
                key={p.fr}
                className="flex items-start gap-3"
                style={{
                  backgroundColor: 'var(--tb-surface)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '14px',
                  padding: '13px 15px',
                }}
              >
                <span
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: '34px', height: '34px', borderRadius: '10px',
                    backgroundColor: 'var(--tb-tint)',
                  }}
                >
                  <Icon size={17} color="var(--tb-accent-text)" />
                </span>
                <span>
                  <span
                    className="block"
                    style={{
                      fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '14px',
                      color: 'var(--tb-text)', lineHeight: 1.35,
                    }}
                  >
                    {t({ fr: p.fr, ar: p.ar, tr: p.tr, ru: p.ru, de: p.de, en: p.en, es: p.es, it: p.it })}
                  </span>
                  <span
                    className="block"
                    style={{
                      fontFamily: "'Inter', sans-serif", fontSize: '13px',
                      color: 'var(--tb-text-secondary)', lineHeight: 1.5, marginTop: '2px',
                    }}
                  >
                    {t({ fr: p.subFr, ar: p.subAr, tr: p.subTr, ru: p.subRu, de: p.subDe, en: p.subEn, es: p.subEs, it: p.subIt })}
                  </span>
                </span>
              </li>
              );
            })}
          </ul>
        </div>

        <div className="px-8 pt-6 pb-8">
          <button
            type="button"
            onClick={accept}
            autoFocus
            className="w-full flex items-center justify-center gap-2 transition-opacity duration-200 hover:opacity-90"
            style={{
              padding: '16px 24px', borderRadius: '100px',
              backgroundColor: 'var(--tb-text)', color: 'var(--tb-bg)',
              fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '15px',
              letterSpacing: '0.06em', border: 'none', cursor: 'pointer',
            }}
          >
            {t({ fr: 'OK, j’ai compris', ar: 'تمام، فهمت' })}
          </button>

        </div>
      </div>
    </div>
  );
}
