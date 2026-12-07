import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { shadeCategories as categories } from '../data/shades';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ─── DATA ─── */


/* ─── COMPONENT ─── */
interface ColorSelectionProps {
  onShadeSelect?: (shadeCode: string) => void;
}

export default function ColorSelection({ onShadeSelect }: ColorSelectionProps) {
  const navigate = useNavigate();
  const { lang, isRTL } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const circlesRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [selectedCategory, setSelectedCategory] = useState('bruns');
  const [isSwitching, setIsSwitching] = useState(false);

  const currentCategory = categories.find((c) => c.id === selectedCategory) || categories[1];

  /* GSAP — section entrance */
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.12,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      if (circlesRef.current) {
        gsap.fromTo(
          circlesRef.current.querySelectorAll('.cat-circle'),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: {
              trigger: circlesRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      if (gridRef.current) {
        gsap.fromTo(
          gridRef.current.querySelectorAll('.shade-card'),
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
            stagger: 0.08,
            delay: 0.3,
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  /* GSAP — category switch */
  const handleCategoryChange = (catId: string) => {
    if (catId === selectedCategory || isSwitching) return;
    setIsSwitching(true);

    if (gridRef.current) {
      gsap.to(gridRef.current.querySelectorAll('.shade-card'), {
        opacity: 0,
        y: -10,
        duration: 0.2,
        stagger: 0.03,
        ease: 'power2.in',
        onComplete: () => {
          setSelectedCategory(catId);
          requestAnimationFrame(() => {
            if (gridRef.current) {
              gsap.fromTo(
                gridRef.current.querySelectorAll('.shade-card'),
                { opacity: 0, y: 20 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.5,
                  ease: 'power3.out',
                  stagger: 0.06,
                  onComplete: () => setIsSwitching(false),
                }
              );
            }
          });
        },
      });
    } else {
      setSelectedCategory(catId);
      setIsSwitching(false);
    }
  };

  const handleShadeClick = (shadeCode: string) => {
    if (onShadeSelect) onShadeSelect(shadeCode);
    navigate('/perruques-long');
  };

  return (
    <section
      ref={sectionRef}
      id="colors"
      className="relative w-full"
      style={{ zIndex: 1, backgroundColor: 'var(--tb-bg-secondary)' }}
    >
      {/* ─── A. Section Header ─── */}
      <div style={{ padding: '120px 0 40px' }}>
        <div
          ref={headerRef}
          className="max-w-[1200px] mx-auto px-6 lg:px-10 text-center"
        >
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
            {tl(lang, { fr: 'PALETTE DE COULEURS', ar: 'لوحة الألوان' })}
          </p>

          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 400,
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              color: 'var(--tb-accent-text)',
              lineHeight: 1.15,
              marginBottom: '12px',
            }}
          >
            {tl(lang, { fr: 'Choisissez Votre Teinte', ar: 'اختاري لونكِ' })}
          </h2>

          <p
            className="mx-auto"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '16px',
              color: 'var(--tb-text-secondary)',
              maxWidth: '600px',
              lineHeight: 1.6,
            }}
          >
            {tl(lang, {
    fr: 'Explorez nos 8 familles de couleurs et trouvez la teinte parfaite pour vous.',
    ar: 'استكشفي عائلاتنا الثماني من الألوان واعثري على الظل المثالي لكِ.',
  })}
          </p>
        </div>
      </div>

      {/* ─── B. Category Circle Swatches ─── */}
      <div
        ref={circlesRef}
        className="max-w-[1200px] mx-auto px-6 lg:px-10"
        style={{ padding: '40px 0' }}
      >
        <div
          className="flex items-start justify-center gap-5 lg:gap-8 overflow-x-auto pb-4"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            flexDirection: isRTL ? 'row-reverse' : 'row',
            scrollSnapType: 'x mandatory',
          }}
        >
          <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; }`}</style>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                className="cat-circle flex flex-col items-center gap-3 flex-shrink-0 cursor-pointer"
                style={{
                  scrollSnapAlign: 'center',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                }}
                onClick={() => handleCategoryChange(cat.id)}
              >
                <div
                  className="rounded-full overflow-hidden"
                  style={{
                    width: 'clamp(64px, 10vw, 80px)',
                    height: 'clamp(64px, 10vw, 80px)',
                    boxShadow: isSelected
                      ? '0 0 0 3px #d4a5a5, 0 0 0 7px var(--tb-bg-secondary), 0 4px 16px rgba(0,0,0,0.12)'
                      : '0 2px 8px rgba(0,0,0,0.08)',
                    transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.transform = 'scale(1.08)';
                      e.currentTarget.style.boxShadow =
                        '0 4px 16px rgba(0,0,0,0.12)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow =
                        '0 2px 8px rgba(0,0,0,0.08)';
                    }
                  }}
                >
                  <img
                    src={cat.image}
                    alt={tl(lang, { fr: cat.labelFr, ar: cat.labelAr })}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '12px',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: isSelected ? 'var(--tb-text)' : 'var(--tb-text-muted)',
                    transition: 'color 0.3s ease',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tl(lang, { fr: cat.labelFr, ar: cat.labelAr })}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── C. Shade Grid ─── */}
      <div
        className="max-w-[1200px] mx-auto px-6 lg:px-10"
        style={{ padding: '0 0 120px' }}
      >
        <div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          style={{ gap: '24px' }}
        >
          {currentCategory.shades.map((shade, idx) => (
            <div
              key={`${selectedCategory}-${shade.code}-${idx}`}
              className="shade-card rounded-2xl overflow-hidden"
              style={{
                backgroundColor: 'var(--tb-bg-secondary)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                transition: 'all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow =
                  '0 8px 32px rgba(0,0,0,0.1)';
                const img = e.currentTarget.querySelector(
                  '.shade-img'
                ) as HTMLElement;
                if (img) img.style.transform = 'scale(1.03)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow =
                  '0 2px 12px rgba(0,0,0,0.06)';
                const img = e.currentTarget.querySelector(
                  '.shade-img'
                ) as HTMLElement;
                if (img) img.style.transform = 'scale(1)';
              }}
            >
              {/* Shade Image with color tint overlay */}
              <div
                className="relative overflow-hidden"
                style={{ aspectRatio: '4/5' }}
              >
                <img
                  src={shade.image || currentCategory.image}
                  alt={tl(lang, { fr: shade.nameFr, ar: shade.nameAr })}
                  className="shade-img w-full h-full object-cover"
                  style={{
                    transition: 'transform 0.6s ease',
                  }}
                  loading="lazy"
                />
                {/* Color tint overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundColor: shade.hex,
                    opacity: 0.35,
                    mixBlendMode: 'multiply',
                  }}
                />
                {/* Bottom gradient for text legibility */}
                <div
                  className="absolute bottom-0 left-0 right-0"
                  style={{
                    height: '40%',
                    background:
                      'linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 100%)',
                  }}
                />
              </div>

              {/* Card Content */}
              <div style={{ padding: '16px 20px 20px' }}>
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    fontSize: '13px',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: 'var(--tb-text)',
                    marginBottom: '12px',
                  }}
                >
                  {tl(lang, { fr: shade.nameFr, ar: shade.nameAr })} ({shade.code})
                </p>

                <button
                  onClick={() => handleShadeClick(shade.code)}
                  className="w-full"
                  style={{
                    height: '44px',
                    backgroundColor: '#d4a5a5',
                    /* the rose pill is fixed, so the label cannot follow the
                       theme: near-white on it measured 2.16:1 */
                    color: '#1a1a1a',
                    borderRadius: '8px',
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '13px',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#c49494';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#d4a5a5';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {tl(lang, {
    fr: 'Voir les Produits',
    ar: 'عرض المنتجات',
  })}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
