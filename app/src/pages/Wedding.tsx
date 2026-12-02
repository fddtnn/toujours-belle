import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { Star, ChevronLeft, ChevronRight, Quote, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Footer from '../sections/Footer';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */




const ctaCards = [
  {
    title: 'Quiz Coiffure de Mariée',
    desc: 'Trouvez votre coiffure de mariage parfaite',
    btn: 'Faire le Quiz',
    image: '/images/cta-quiz.jpg',
  },
  {
    title: 'Assortiment Express de Couleur',
    desc: 'Envoyez-nous une photo, nous assortissons votre teinte',
    btn: 'Assortir ma Couleur',
    image: '/images/cta-color.jpg',
  },
  {
    title: 'Cheveux Primés',
    desc: 'Reconnus par les mariées et les stylistes du monde entier',
    btn: 'Voir les Prix',
    image: '/images/cta-awards.jpg',
  },
];



/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function Wedding() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const [readMore, setReadMore] = useState(false);
  const [expandedReview, setExpandedReview] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.wed-reveal').forEach((el) => {
        gsap.fromTo(el, { y: 40, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        });
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);



  const t = {
    heroTitle: tl(lang, {
    fr: 'Extensions pour Mariage — Collection Mariée 2027',
    ar: 'إكسسوارات شعر الزفاف — مجموعة العروس 2027',
  }),
    heroSub: tl(lang, {
    fr: 'Naturellement Vous',
    ar: 'طبيعياً أنتِ',
  }),
    musesTitle: tl(lang, { fr: 'Rencontrez Nos Muses', ar: 'تعرفي على ملهماتنا' }),
    musesText: tl(lang, {
    fr: 'Découvrez nos vraies mariées et leurs looks approuvés pour l\'allée. Des extensions naturelles qui subliment chaque coiffure de mariage, des chignons sophistiqués aux ondulations hollywoodiennes. Chaque mariée mérite de se sentir exceptionnelle le jour de son mariage.',
    ar: 'اكتشفي عرائسنا الحقيقيات وأناقتهن المعتمدة. إكسسوارات طبيعية تُجمّل كل تسريحة زفاف، من الكعكات الراقية إلى الموجات الهوليوودية. كل عروس تستحق أن تشعر باستثنائية في يوم زفافها.',
  }),
    readMore: tl(lang, { fr: 'Lire la suite', ar: 'اقرأي المزيد' }),
    readLess: tl(lang, { fr: 'Réduire', ar: 'أقل' }),
    chooseStyle: tl(lang, { fr: 'Choisir par style', ar: 'اختاري حسب التسريحة' }),
    all: tl(lang, { fr: 'Tout', ar: 'الكل' }),
    hairUp: tl(lang, { fr: 'Chignon', ar: 'شعر مرفوع' }),
    hairDown: tl(lang, { fr: 'Cheveux Lâchés', ar: 'شهر منسدل' }),
    halfUp: tl(lang, { fr: 'Mi-Haut Mi-Bas', ar: 'نصف مرفوع' }),
    braids: tl(lang, { fr: 'Tresses', ar: 'ضفائر' }),
    ctaTitle: tl(lang, { fr: 'Toujours incertaine ? On vous guide.', ar: 'ما زلتِ محتارة؟ نحن هنا.' }),
    ugcTitle: tl(lang, { fr: 'Les Mariées qui nous inspirent.', ar: 'عرائس يلهموننا.' }),
    ugcSub: tl(lang, {
    fr: 'Vous pourriez être notre prochaine muse. Partagez votre coiffure de mariée et inspirez celles qui vous suivront.',
    ar: 'يمكنكِ أن تكوني ملهمتنا القادمة. شاركي تسريحة زفافكِ وألهمي العروس التي تليها.',
  }),
    shopNow: tl(lang, { fr: 'Acheter', ar: 'تسوقي' }),
  };


  return (
    <div ref={pageRef} style={{ backgroundColor: 'var(--tb-card)', fontFamily: "'Inter', sans-serif" }}>
      {/* ========== SECTION 1 — HERO BANNER ========== */}
      <section
        className="relative w-full overflow-hidden"
        style={{
          minHeight: '92vh',
          background: 'var(--tb-bg)',
        }}
      >
        <div className="wed-reveal max-w-[1400px] mx-auto flex flex-col md:flex-row items-stretch" style={{ minHeight: '92vh' }}>
          {/* Image left — full height, its own proportions.
              The photo is a tall portrait; cropping it to a landscape panel
              cut the dress off, so the column follows the image instead. */}
          <div className="w-full md:w-auto relative flex items-center justify-center overflow-hidden">
            <img
              src="/images/bridal-hero-2027.jpg"
              alt="Bride wedding hair"
              className="block w-full md:w-auto md:h-full object-contain"
              style={{ maxHeight: '92vh' }}
            />
            {/* softens the edge where the photo meets the page */}
            <div
              className="absolute top-0 right-0 bottom-0 hidden md:block pointer-events-none"
              style={{
                width: '90px',
                background: 'linear-gradient(to right, transparent 0%, var(--tb-bg) 100%)',
              }}
            />
          </div>

          {/* Text right */}
          <div
            className="w-full md:flex-1 flex flex-col justify-center"
            style={{ padding: '80px 48px', backgroundColor: 'var(--tb-bg)', maxWidth: '640px' }}
          >
            <p
              className="uppercase tracking-widest mb-6"
              style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#c8adad', fontWeight: 600, letterSpacing: '0.25em' }}
            >
              {tl(lang, { fr: 'COLLECTION MARIAGE 2027', ar: 'مجموعة الزفاف 2027' })}
            </p>
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 'clamp(32px, 4.5vw, 52px)',
                fontWeight: 500,
                color: 'var(--tb-text)',
                lineHeight: 1.12,
                letterSpacing: '0.02em',
                marginBottom: '16px',
              }}
            >
              {t.heroTitle}
            </h1>
            <p
              className="mb-8"
              style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', color: '#c8adad', letterSpacing: '0.08em' }}
            >
              {t.heroSub}
            </p>
            <div className="flex gap-4 flex-wrap">
              <button
                className="transition-all duration-200 hover:opacity-80"
                style={{
                  padding: '14px 32px',
                  borderRadius: '50px',
                  backgroundColor: 'var(--tb-text)',
                  color: 'var(--tb-card)',
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '13px',
                  fontWeight: 500,
                  letterSpacing: '0.05em',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {tl(lang, { fr: 'Découvrir la Collection', ar: 'اكتشفي المجموعة' })} →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========== SECTION 2 — MEET OUR MUSES ========== */}
      <section style={{ padding: '80px 24px', backgroundColor: 'var(--tb-card)' }}>
        <div className="wed-reveal max-w-[720px] mx-auto text-center">
          <h2
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 500, color: 'var(--tb-text)', letterSpacing: '0.02em', marginBottom: '24px' }}
          >
            {t.musesTitle}
          </h2>
          <div
            className="overflow-hidden transition-all duration-500"
            style={{ maxHeight: readMore ? '500px' : '80px' }}
          >
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', lineHeight: 1.7, color: '#666666' }}>
              {t.musesText}
            </p>
          </div>
          <button
            onClick={() => setReadMore(!readMore)}
            className="mt-4 uppercase tracking-widest hover:opacity-70 transition-opacity"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 600, color: '#c8adad', letterSpacing: '0.15em', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            {readMore ? t.readLess : t.readMore}
          </button>
        </div>
      </section>

      {/* ========== SECTION 3 — COLLECTION COMING SOON ========== */}
      {/* The 2027 collection is not photographed yet. Rather than show empty
          placeholder tiles and a single old clip, the section says so. */}
      <section style={{ padding: '0 24px 80px', backgroundColor: 'var(--tb-card)' }}>
        <div className="max-w-[1200px] mx-auto wed-reveal">
          <div
            className="flex flex-col items-center justify-center text-center"
            style={{
              borderRadius: '24px',
              border: '1px solid var(--tb-border)',
              backgroundColor: 'var(--tb-bg)',
              padding: '72px 24px',
            }}
          >
            <Sparkles size={26} style={{ color: 'var(--tb-accent-text)', marginBottom: '18px' }} />
            <p
              style={{
                fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '11px',
                letterSpacing: '0.18em', textTransform: 'uppercase',
                color: 'var(--tb-accent-text)', marginBottom: '14px',
              }}
            >
              {tl(lang, {
                fr: 'COLLECTION MARIAGE 2027',
                ar: '\u0645\u062c\u0645\u0648\u0639\u0629 \u0627\u0644\u0632\u0641\u0627\u0641 2027',
              })}
            </p>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif", fontWeight: 400,
                fontSize: 'clamp(2rem, 5vw, 3rem)', lineHeight: 1.15,
                color: 'var(--tb-text)', marginBottom: '14px',
              }}
            >
              Coming soon
            </h2>
            <p
              style={{
                fontFamily: "'Inter', sans-serif", fontSize: '15px', lineHeight: 1.7,
                color: 'var(--tb-text-secondary)', maxWidth: '46ch',
              }}
            >
              {tl(lang, {
                fr: 'Les photos de la collection arrivent bient\u00f4t. \u00c9crivez-nous en attendant, nous vous conseillons d\u00e8s maintenant.',
                ar: '\u0635\u0648\u0631 \u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629 \u0642\u0631\u064a\u0628\u0627\u064b. \u0631\u0627\u0633\u0644\u064a\u0646\u0627 \u0641\u064a \u0627\u0644\u0623\u062b\u0646\u0627\u0621 \u0648\u0646\u0633\u0627\u0639\u062f\u0643\u0650 \u0645\u0646 \u0627\u0644\u0622\u0646.',
                tr: 'Koleksiyonun foto\u011fraflar\u0131 \u00e7ok yak\u0131nda. Bu arada bize yaz\u0131n, \u015fimdiden size yol g\u00f6sterelim.',
                ru: '\u0424\u043e\u0442\u043e\u0433\u0440\u0430\u0444\u0438\u0438 \u043a\u043e\u043b\u043b\u0435\u043a\u0446\u0438\u0438 \u0441\u043a\u043e\u0440\u043e \u043f\u043e\u044f\u0432\u044f\u0442\u0441\u044f. \u041d\u0430\u043f\u0438\u0448\u0438\u0442\u0435 \u043d\u0430\u043c \u2014 \u043c\u044b \u043f\u043e\u0434\u0441\u043a\u0430\u0436\u0435\u043c \u0443\u0436\u0435 \u0441\u0435\u0439\u0447\u0430\u0441.',
                de: 'Die Fotos der Kollektion folgen in K\u00fcrze. Schreiben Sie uns in der Zwischenzeit, wir beraten Sie schon jetzt.',
                en: 'The collection photos are coming shortly. Write to us in the meantime and we will advise you now.',
                es: 'Las fotos de la colección llegan muy pronto. Escríbanos mientras tanto y la asesoramos ya.',
                it: 'Le foto della collezione arrivano a breve. Ci scriva nel frattempo e la consigliamo subito.',
              })}
            </p>
          </div>
        </div>
      </section>

      {/* ========== SECTION 4 — THREE CTA CARDS ========== */}
      <section style={{ padding: '80px 24px', backgroundColor: 'var(--tb-bg)' }}>
        <div className="max-w-[1200px] mx-auto">
          <h2
            className="wed-reveal text-center mb-12"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 500, color: 'var(--tb-text)', letterSpacing: '0.02em' }}
          >
            {t.ctaTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ctaCards.map((card, idx) => (
              <div
                key={idx}
                className="wed-reveal relative overflow-hidden transition-all duration-300 hover:-translate-y-1"
                style={{
                  minHeight: '320px',
                  borderRadius: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '32px',
                  cursor: 'pointer',
                }}
              >
                {/* Background Image */}
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 w-full h-full object-cover"
                loading="lazy" />
                {/* Dark overlay for text readability */}
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.05) 100%)' }}
                />
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', fontWeight: 500, color: 'var(--tb-card)', marginBottom: '8px', textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                    {tl(lang, { fr: card.title })}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'rgba(255,255,255,0.9)', marginBottom: '16px', lineHeight: 1.6 }}>
                    {tl(lang, { fr: card.desc })}
                  </p>
                  <button
                    className="transition-all duration-200 hover:opacity-80"
                    style={{
                      padding: '12px 28px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--tb-text)',
                      color: 'var(--tb-card)',
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '13px',
                      fontWeight: 500,
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {tl(lang, { fr: card.btn })} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Back link */}
      <div className="max-w-7xl mx-auto px-6 py-6" style={{ backgroundColor: 'var(--tb-card)' }}>
        <button
          onClick={() => navigate('/')}
          className="text-sm hover:text-[#c8adad] transition-colors duration-300"
          style={{ fontFamily: "'Inter', sans-serif", color: 'var(--tb-text-muted)', textDecoration: 'underline' }}
        >
          {tl(lang, { fr: "← Retour à l'accueil", ar: 'العودة إلى الرئيسية →' })}
        </button>
      </div>

      <Footer />
    </div>
  );
}
