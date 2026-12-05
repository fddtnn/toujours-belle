/* Tarifs & frais de livraison.
 *
 * Two cards, one question each: what a Tunisian order costs, and what is
 * added on top of the displayed price abroad. The menu's "Livraison" entry
 * pointed at a homepage anchor and landed nowhere; it now opens this page.
 */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useGoBack } from '../components/BackButton';
import {
  Sparkles, ArrowLeft, MapPin, Globe, Plane, ShieldCheck,
  Landmark, Receipt, Truck, Megaphone,
} from 'lucide-react';
import gsap from 'gsap';

/* The three charges a parcel meets at the border. Each is the buyer's, and
   none of them is known to us before the parcel arrives, so the page names
   them rather than quoting a figure. */
const abroadItems = [
  {
    icon: Landmark,
    fr: 'Droits de douane',
    ar: 'الرسوم الجمركية',
  },
  {
    icon: Receipt,
    fr: 'TVA à l’importation',
    ar: 'ضريبة القيمة المضافة عند الاستيراد',
  },
  {
    icon: Truck,
    fr: 'Frais de livraison internationale',
    ar: 'رسوم الشحن الدولي',
  },
];

export default function Livraison() {
  const { lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (pageRef.current) {
      gsap.fromTo(
        pageRef.current.querySelectorAll('.liv-animate'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08 }
      );
    }
  }, []);

  return (
    <div ref={pageRef} style={{ backgroundColor: 'var(--tb-bg)', minHeight: '100vh' }}>
      {/* Header */}
      <nav
        className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 lg:px-10"
        style={{
          zIndex: 100,
          backgroundColor: 'rgba(250, 246, 244, 0.9)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--tb-border)',
        }}
      >
        <button
          onClick={goBack}
          className="flex items-center gap-2 hover:text-[#d4a5a5] transition-colors"
          style={{ color: 'var(--tb-text)', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <ArrowLeft size={20} />
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 500 }}>
            {tl(lang, { fr: 'Retour', ar: 'رجوع' })}
          </span>
        </button>

        <a
          href="/"
          onClick={(e) => { e.preventDefault(); navigate('/'); }}
          className="flex items-center gap-2"
          style={{ fontFamily: "'Playfair Display', serif", color: 'var(--tb-text)', fontSize: '18px' }}
        >
          <Sparkles size={18} color="#d4a5a5" />
          Toujours Belle
        </a>

        <div style={{ width: '60px' }} />
      </nav>

      {/* Content */}
      <div className="pt-24 pb-20 px-6 lg:px-10" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="max-w-[980px] mx-auto">
          {/* Title */}
          <div className="liv-animate text-center mb-10">
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '11px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--tb-text-muted)',
                marginBottom: '16px',
              }}
            >
              {tl(lang, { fr: 'LIVRAISON', ar: 'التوصيل' })}
            </p>
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 400,
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                color: 'var(--tb-text)',
                lineHeight: 1.15,
                marginBottom: '12px',
              }}
            >
              {tl(lang, { fr: 'Tarifs & Frais de Livraison', ar: 'الأسعار ورسوم التوصيل' })}
            </h1>
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '16px',
                color: 'var(--tb-text-muted)',
                lineHeight: 1.6,
              }}
            >
              {tl(lang, {
                fr: 'Ce que vous payez, et ce qui s’y ajoute selon votre pays.',
                ar: 'ما تدفعينه، وما يُضاف إليه حسب بلدك.',
              })}
            </p>
          </div>

          {/* The two cases, side by side */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Tunisia */}
            <div
              className="liv-animate rounded-2xl overflow-hidden flex flex-col"
              style={{
                border: '1px solid var(--tb-border)',
                backgroundColor: 'var(--tb-card)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
              }}
            >
              <div
                className="flex items-center gap-3 px-6 py-4"
                style={{ backgroundColor: 'var(--tb-tint)', borderBottom: '1px solid var(--tb-border)' }}
              >
                <MapPin size={20} color="#d4a5a5" className="flex-shrink-0" />
                <h2
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '19px',
                    fontWeight: 500,
                    color: 'var(--tb-text)',
                  }}
                >
                  {tl(lang, { fr: 'Commandes en Tunisie', ar: 'الطلبات داخل تونس' })}
                </h2>
              </div>

              <div className="px-6 py-8 flex-1 flex flex-col items-center justify-center text-center">
                <p
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: 'clamp(1.4rem, 2.6vw, 1.9rem)',
                    fontWeight: 500,
                    color: 'var(--tb-text)',
                    lineHeight: 1.35,
                  }}
                >
                  {tl(lang, { fr: 'Prix indiqué = Prix final', ar: 'السعر المعروض = السعر النهائي' })}
                </p>
                <span
                  className="block mt-3 mb-5"
                  style={{ width: '64px', height: '2px', backgroundColor: '#d4a5a5', borderRadius: '2px' }}
                />
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} color="#d4a5a5" className="flex-shrink-0" />
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '14px',
                      color: 'var(--tb-text-muted)',
                    }}
                  >
                    {tl(lang, { fr: 'TVA locale incluse', ar: 'شاملاً الضريبة المحلية' })}
                  </p>
                </div>
              </div>
            </div>

            {/* Abroad */}
            <div
              className="liv-animate rounded-2xl overflow-hidden flex flex-col"
              style={{
                border: '1px solid var(--tb-border)',
                backgroundColor: 'var(--tb-card)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
              }}
            >
              <div
                className="flex items-center gap-3 px-6 py-4"
                style={{ backgroundColor: 'var(--tb-tint)', borderBottom: '1px solid var(--tb-border)' }}
              >
                <Globe size={20} color="#d4a5a5" className="flex-shrink-0" />
                <h2
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '19px',
                    fontWeight: 500,
                    color: 'var(--tb-text)',
                    flex: 1,
                  }}
                >
                  {tl(lang, { fr: 'Commandes à l’étranger', ar: 'الطلبات خارج تونس' })}
                </h2>
                <Plane size={18} color="var(--tb-text-muted)" className="flex-shrink-0" />
              </div>

              <div className="px-6 py-8 flex-1 flex flex-col">
                <p
                  className="text-center"
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: 'clamp(1.4rem, 2.6vw, 1.9rem)',
                    fontWeight: 500,
                    color: 'var(--tb-text)',
                    lineHeight: 1.35,
                  }}
                >
                  {tl(lang, { fr: 'Prix indiqué + Frais supplémentaires', ar: 'السعر المعروض + رسوم إضافية' })}
                </p>
                <span
                  className="block mx-auto mt-3 mb-6"
                  style={{ width: '64px', height: '2px', backgroundColor: '#d4a5a5', borderRadius: '2px' }}
                />
                <ul className="space-y-4">
                  {abroadItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.fr} className="flex items-center gap-3">
                        <span
                          className="flex items-center justify-center rounded-lg flex-shrink-0"
                          style={{ width: '36px', height: '36px', backgroundColor: 'var(--tb-tint)' }}
                        >
                          <Icon size={17} color="#d4a5a5" />
                        </span>
                        <span
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: '15px',
                            color: 'var(--tb-text)',
                          }}
                        >
                          {tl(lang, { fr: item.fr, ar: item.ar })}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>

          {/* The promise under the two cards */}
          <div
            className="liv-animate flex items-center justify-center gap-3 mt-8 px-6 py-4 rounded-full"
            style={{ backgroundColor: 'var(--tb-tint)', border: '1px solid var(--tb-border)' }}
          >
            <Megaphone size={18} color="#d4a5a5" className="flex-shrink-0" />
            <p
              className="text-center"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '15px',
                color: 'var(--tb-text)',
              }}
            >
              {tl(lang, {
                fr: 'Une transparence totale pour une expérience sereine',
                ar: 'شفافية كاملة من أجل تجربة مطمئنة',
              })}
            </p>
          </div>

          {/* Delivery times, the question that follows this one */}
          <p
            className="liv-animate text-center mt-8"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '13px',
              color: 'var(--tb-text-muted)',
              lineHeight: 1.7,
            }}
          >
            {tl(lang, {
              fr: 'Livraison en 5 à 10 jours. Les frais à l’étranger sont réglés au transporteur ou à la douane, jamais à nous.',
              ar: 'التوصيل خلال 5 إلى 10 أيام. تُدفع رسوم الخارج لشركة الشحن أو للجمارك، وليس لنا.',
            })}
          </p>
        </div>
      </div>
    </div>
  );
}
