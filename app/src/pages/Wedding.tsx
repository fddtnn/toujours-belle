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

const reviews = [
  { name: 'Mika', text: "J'ai récemment acheté des extensions Cliphair pour mon mariage et elles étaient absolument parfaites. Si légères et confortables tout au long de la journée. J'ai dansé toute la nuit et elles sont restées solidement en place. Mon photographe a été étonné de voir à quel point elles semblaient naturelles sur les photos !" },
  { name: 'Sabrina', text: "Achetées pour une mariée qui voulait des ondulations hollywoodiennes pour son grand jour. La couleur se fondait parfaitement avec ses cheveux naturels, et la styliste a dit que c'étaient les meilleures extensions avec lesquelles elle avait jamais travaillé. La mariée était aux anges avec le résultat final !" },
  { name: 'Holly', text: "Je les ai portées le jour de mon mariage et elles étaient fantastiques et sont restées en place toute la journée. De la cérémonie à la dernière danse, mes cheveux étaient impeccables. J'ai reçu tant de compliments des invités qui me demandaient où je m'étais faite coiffer !" },
  { name: 'Lucy', text: "Excellent rapport qualité-prix. Je les ai utilisées pour mon mariage et elles ont rendu mes cheveux tellement plus beaux. La qualité est incroyable pour le prix, et je les réutilise pour les occasions spéciales depuis. Le meilleur achat de ma mariée !" },
  { name: 'Shannon', text: "J'ai reçu tellement de compliments et la styliste les a adorées. Elles m'ont donné tellement de confiance en moi pour mon jour spécial. Les extensions ont ajouté le volume et la longueur parfaits pour mon chignon de mariée de rêve. Je me sentais comme une princesse !" },
  { name: 'Jessica', text: "Je ne peux que recommander ! La qualité était incroyable et l'assortiment de couleur était parfait. J'étais nerveuse à l'idée d'acheter des extensions en ligne mais le guide des couleurs était exact. Ma coiffure de mariée était tout ce dont j'avais rêvé et plus encore !" },
];


/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function Wedding() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const [readMore, setReadMore] = useState(false);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [expandedReview, setExpandedReview] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  /* Carousel autoplay */
  const totalSlides = Math.ceil(reviews.length / 2);

  const startAutoplay = useCallback(() => {
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    autoplayRef.current = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % totalSlides);
    }, 5000);
  }, [totalSlides]);

  useEffect(() => {
    startAutoplay();
    return () => { if (autoplayRef.current) clearInterval(autoplayRef.current); };
  }, [startAutoplay]);

  const handlePrev = () => {
    setCarouselIdx((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
    startAutoplay();
  };

  const handleNext = () => {
    setCarouselIdx((prev) => (prev + 1) % totalSlides);
    startAutoplay();
  };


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
    reviewsTitle: tl(lang, { fr: 'Les avis de nos Mariées', ar: 'لنسمع من عرائسنا' }),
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

      {/* ========== SECTION 5 — BRIDES REVIEWS CAROUSEL ========== */}
      <section
        style={{ padding: '80px 24px', backgroundColor: 'var(--tb-card)' }}
        onMouseEnter={() => { if (autoplayRef.current) clearInterval(autoplayRef.current); }}
        onMouseLeave={startAutoplay}
      >
        <div className="max-w-[1000px] mx-auto">
          <h2
            className="wed-reveal text-center mb-12"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 500, color: 'var(--tb-text)', letterSpacing: '0.02em' }}
          >
            {t.reviewsTitle}
          </h2>

          {/* Carousel */}
          <div className="wed-reveal relative overflow-hidden" ref={carouselRef}>
            <div
              className="flex transition-transform duration-500"
              style={{ transform: `translateX(-${carouselIdx * 100}%)` }}
            >
              {Array.from({ length: totalSlides }).map((_, slideIdx) => (
                <div key={slideIdx} className="w-full flex-shrink-0 flex gap-6" style={{ minWidth: '100%' }}>
                  {[reviews[slideIdx * 2], reviews[slideIdx * 2 + 1]].filter(Boolean).map((review, rIdx) => {
                    const globalIdx = slideIdx * 2 + rIdx;
                    const isExpanded = expandedReview === globalIdx;
                    const initial = review.name.charAt(0);
                    const avatarColors = ['#c8adad', '#d4a5a5', '#b8a090', '#c49393', '#b88282', '#a67c52'];
                    return (
                      <div
                        key={globalIdx}
                        className="flex-1"
                        style={{
                          backgroundColor: 'var(--tb-bg)',
                          borderRadius: '16px',
                          padding: '32px',
                          border: '1px solid var(--tb-border)',
                        }}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: avatarColors[globalIdx % avatarColors.length] }}
                          >
                            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', fontWeight: 600, color: 'var(--tb-card)' }}>
                              {initial}
                            </span>
                          </div>
                          <div>
                            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-text)' }}>
                              {review.name}
                            </p>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} size={12} fill="#D4A843" color="#D4A843" />
                              ))}
                            </div>
                          </div>
                        </div>

                        <Quote size={16} color="#c8adad" className="mb-2" />

                        <div className="overflow-hidden transition-all duration-500" style={{ maxHeight: isExpanded ? '300px' : '60px' }}>
                          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', lineHeight: 1.7, color: '#666666' }}>
                            <strong style={{ color: 'var(--tb-text)' }}>{review.text.split('.')[0]}.</strong>{' '}
                            {review.text.split('.').slice(1).join('.')}
                          </p>
                        </div>

                        <button
                          onClick={() => setExpandedReview(isExpanded ? null : globalIdx)}
                          className="mt-2 hover:opacity-70 transition-opacity"
                          style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 500, color: '#c8adad', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          {isExpanded ? t.readLess : t.readMore}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Arrows */}
            <button
              onClick={handlePrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ backgroundColor: 'var(--tb-card)', boxShadow: '0 2px 12px rgba(0,0,0,0.1)', zIndex: 10 }}
            >
              <ChevronLeft size={20} color="var(--tb-text)" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ backgroundColor: 'var(--tb-card)', boxShadow: '0 2px 12px rgba(0,0,0,0.1)', zIndex: 10 }}
            >
              <ChevronRight size={20} color="var(--tb-text)" />
            </button>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: totalSlides }).map((_, i) => (
              <button
                key={i}
                onClick={() => { setCarouselIdx(i); startAutoplay(); }}
                className="transition-all duration-300"
                style={{
                  width: carouselIdx === i ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '4px',
                  backgroundColor: carouselIdx === i ? '#c8adad' : 'var(--tb-border)',
                  border: 'none',
                  cursor: 'pointer',
                }}
              />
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
