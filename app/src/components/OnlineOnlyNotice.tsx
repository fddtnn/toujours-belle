import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe, Store, Truck, MessageCircle } from 'lucide-react';

/* The one thing a visitor has to know before anything else: there is no shop
   to walk into.

   It only goes away on the button - no backdrop click, no Escape - because a
   visitor who dismisses it by accident is exactly the one who turns up at an
   address that does not exist. Shown once per visit, not once ever: someone
   who comes back a month later needs telling again. */
const SEEN = 'tb-online-only-ack';

export default function OnlineOnlyNotice() {
  const { t, isRTL } = useLanguage();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let acked = false;
    try {
      acked = sessionStorage.getItem(SEEN) === '1';
    } catch {
      /* private window, blocked storage: show it rather than swallow it */
    }
    if (!acked) setOpen(true);
  }, []);

  /* Nothing behind it should scroll while it is up. */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;

  const accept = () => {
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* nothing to do */ }
    setOpen(false);
  };

  const points = [
    {
      icon: Store,
      fr: 'Pas de boutique physique',
      ar: 'ما عندنا محل',
      subFr: 'Nous n’avons aucun magasin où se rendre.',
      subAr: 'ما عندنا أي فرع تزورينه.',
    },
    {
      icon: Globe,
      fr: 'Vente 100% en ligne',
      ar: 'البيع أونلاين 100٪',
      subFr: 'Tout se passe ici et sur WhatsApp.',
      subAr: 'كل شي يتم هنا وعبر واتساب.',
    },
    {
      icon: Truck,
      fr: 'Livraison partout',
      ar: 'التوصيل لكل مكان',
      subFr: 'Votre commande vous est envoyée.',
      subAr: 'طلبكِ يوصلكِ لين عندكِ.',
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
            {t({ fr: 'À LIRE AVANT DE COMMENCER', ar: 'اقرئي قبل أن تبدئي' })}
          </p>

          <h2
            id="online-only-title"
            style={{
              fontFamily: "'Playfair Display', serif", fontWeight: 400,
              fontSize: 'clamp(1.6rem, 5vw, 2rem)', lineHeight: 1.2,
              color: 'var(--tb-text)', marginBottom: '10px',
            }}
          >
            {t({ fr: 'Nous vendons uniquement en ligne', ar: 'نبيع أونلاين فقط' })}
          </h2>

          <p
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: '14.5px', lineHeight: 1.7,
              color: 'var(--tb-text-secondary)', maxWidth: '36ch', margin: '0 auto',
            }}
          >
            {t({
              fr: 'Toujours Belle n’a pas de boutique à visiter. Tout se fait en ligne, et votre commande vous est livrée.',
              ar: 'توجور بيل ما عندها محل تزورينه. كل شي يتم أونلاين، وطلبكِ يوصلكِ لين عندكِ.',
            })}
          </p>
        </div>

        <div className="px-8 pb-2">
          <ul className="space-y-3">
            {points.map(({ icon: Icon, fr, ar, subFr, subAr }) => (
              <li
                key={fr}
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
                    {t({ fr, ar })}
                  </span>
                  <span
                    className="block"
                    style={{
                      fontFamily: "'Inter', sans-serif", fontSize: '13px',
                      color: 'var(--tb-text-secondary)', lineHeight: 1.5, marginTop: '2px',
                    }}
                  >
                    {t({ fr: subFr, ar: subAr })}
                  </span>
                </span>
              </li>
            ))}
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

          <p
            className="text-center mt-4 flex items-center justify-center gap-1.5"
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: '12.5px',
              color: 'var(--tb-text-muted)',
            }}
          >
            <MessageCircle size={13} />
            {t({ fr: 'Une question ? Écrivez-nous sur WhatsApp.', ar: 'عندكِ سؤال؟ راسلينا على واتساب.' })}
          </p>
        </div>
      </div>
    </div>
  );
}
