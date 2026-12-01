import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Star } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const products = [
  {
    nameFr: 'Shampoing Nourrissant',
    nameAr: 'شامبو مغذي',
    image: '/images/accessoires/acc18.jpg',
    tagFr: 'Haircare',
    tagAr: 'العناية',
  },
  {
    nameFr: 'Après-Shampoing Hydratant',
    nameAr: 'بلسم مرطب',
    image: '/images/accessoires/acc27.jpg',
    tagFr: 'Haircare',
    tagAr: 'العناية',
  },
  {
    nameFr: 'Sérum Elixir Argan',
    nameAr: 'سيروم أرجان',
    image: '/images/accessoires/acc23.jpg',
    tagFr: 'Soin',
    tagAr: 'علاج',
  },
  {
    nameFr: 'Brosse Lissante',
    nameAr: 'فرشاة شعر',
    image: '/images/accessoires/acc9.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Bonnet Satin',
    nameAr: 'بونيه ساتان',
    image: '/images/accessoires/acc10.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Barrettes Ornées',
    nameAr: 'مشابك ذهبية',
    image: '/images/accessoires/acc25.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Masque Réparateur',
    nameAr: 'ماسك إصلاحي',
    image: '/images/accessoires/acc24.jpg',
    tagFr: 'Soin',
    tagAr: 'علاج',
  },
  {
    nameFr: 'Colle Perruque',
    nameAr: 'غراء الباروكة',
    image: '/images/accessoires/acc2.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },

  /* The rest of the accessory catalogue, so the home page shows the
     range rather than a sample of it. Names match the Accessoires
     page exactly, which also means the shared dictionary already
     translates them. */
  {
    nameFr: 'Bandes adhésives Ultra Hold',
    nameAr: 'لصقات ألترا هولد',
    image: '/images/accessoires/acc1.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Duo colle & dissolvant',
    nameAr: 'طقم غراء ومزيل',
    image: '/images/accessoires/acc3.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Rouleaux adhésifs Lace Front — 3 yards',
    nameAr: 'شرائط لاصقة ليس فرونت — 3 ياردات',
    image: '/images/accessoires/acc4.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Dissolvants — trois formules',
    nameAr: 'مزيلات — ثلاث تركيبات',
    image: '/images/accessoires/acc5.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Tête à perruque & trépied',
    nameAr: 'رأس عرض مع حامل ثلاثي',
    image: '/images/accessoires/acc6.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Brosses ventilées dorées',
    nameAr: 'فرشاتان ذهبيتان مفرّغتان',
    image: '/images/accessoires/acc7.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Bandeaux antidérapants en velours',
    nameAr: 'ربطات مخمل مانعة للانزلاق',
    image: '/images/accessoires/acc8.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Support & cintre à perruque',
    nameAr: 'حامل وعلّاقة باروكة',
    image: '/images/accessoires/acc11.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Brosses — trois finitions',
    nameAr: 'ثلاث فرش بثلاث تشطيبات',
    image: '/images/accessoires/acc12.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Chouchou en satin',
    nameAr: 'سكرانشي ساتان',
    image: '/images/accessoires/acc13.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Bonnets sous-perruque',
    nameAr: 'شبكات تحت الباروكة',
    image: '/images/accessoires/acc14.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Housses de rangement',
    nameAr: 'أكياس حفظ الباروكة',
    image: '/images/accessoires/acc15.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Coffret soin complet',
    nameAr: 'طقم العناية الكامل',
    image: '/images/accessoires/acc16.jpg',
    tagFr: 'Soin',
    tagAr: 'عناية',
  },
  {
    nameFr: 'Pinces crabe',
    nameAr: 'مشابك كلاب',
    image: '/images/accessoires/acc17.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Bandes adhésives pré-découpées',
    nameAr: 'لصقات مقصوصة مسبقاً',
    image: '/images/accessoires/acc19.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Bandes de maintien silicone',
    nameAr: 'ربطات تثبيت بنقاط سيليكون',
    image: '/images/accessoires/acc20.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Shampoing colorant & shampoing violet',
    nameAr: 'شامبو ملوّن وشامبو بنفسجي',
    image: '/images/accessoires/acc21.jpg',
    tagFr: 'Haircare',
    tagAr: 'العناية',
  },
  {
    nameFr: 'Feuilles adhésives & toile de maintien',
    nameAr: 'شرائح لاصقة وشبكة تثبيت',
    image: '/images/accessoires/acc22.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Pochettes en satin',
    nameAr: 'أكياس ساتان',
    image: '/images/accessoires/acc26.jpg',
    tagFr: 'Accessoire',
    tagAr: 'إكسسوار',
  },
  {
    nameFr: 'Fixing Spray — fixateur de maquillage',
    nameAr: 'بخاخ تثبيت المكياج',
    image: '/images/accessoires/acc28.jpg',
    tagFr: 'Soin',
    tagAr: 'عناية',
  },
];

export default function Haircare() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1,
            scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
          }
        );
      }
      if (gridRef.current) {
        gsap.fromTo(
          gridRef.current.querySelectorAll('.hc-card'),
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08,
            scrollTrigger: { trigger: gridRef.current, start: 'top 85%' },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="haircare"
      className="relative w-full"
      style={{ zIndex: 1, backgroundColor: 'var(--tb-bg)', padding: '120px 0' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-14">
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: '11px',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--tb-accent-text)',
              marginBottom: '10px',
            }}
          >
            {tl(lang, { fr: 'SOIN & STYLE', ar: 'العناية والأناقة' })}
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
            {tl(lang, { fr: 'Haircare & Accessoires', ar: 'العناية بالشعر والإكسسوارات' })}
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
    fr: 'Des produits professionnels et des accessoires soigneusement sélectionnés pour sublimer vos cheveux au quotidien.',
    ar: 'منتجات مهنية وإكسسوارات مختارة بعناية لتجميل شعركِ يوميًا.',
  })}
          </p>
        </div>

        {/* Product Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          style={{ gap: '24px' }}
        >
          {products.map((p, idx) => (
            <div
              key={idx}
              className="hc-card rounded-2xl overflow-hidden bg-white"
              style={{
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                transition: 'all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow =
                  '0 8px 32px rgba(0,0,0,0.1)';
                const img = e.currentTarget.querySelector(
                  '.hc-img'
                ) as HTMLElement;
                if (img) img.style.transform = 'scale(1.03)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow =
                  '0 2px 12px rgba(0,0,0,0.06)';
                const img = e.currentTarget.querySelector(
                  '.hc-img'
                ) as HTMLElement;
                if (img) img.style.transform = 'scale(1)';
              }}
            >
              {/* Image */}
              <div
                className="relative overflow-hidden"
                style={{ aspectRatio: '1/1.2' }}
              >
                <img
                  src={p.image}
                  alt={tl(lang, { fr: p.nameFr, ar: p.nameAr })}
                  className="hc-img w-full h-full object-cover"
                  style={{ transition: 'transform 0.6s ease' }}
                  loading="lazy"
                />
              </div>

              {/* Content */}
              <div style={{ padding: '14px 16px 18px' }}>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '10px',
                    color: 'var(--tb-accent-text)',
                    fontWeight: 500,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {tl(lang, { fr: p.tagFr, ar: p.tagAr })}
                </span>
                <h3
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '14px',
                    color: 'var(--tb-text)',
                    marginTop: '4px',
                    marginBottom: '6px',
                    lineHeight: 1.3,
                  }}
                >
                  {tl(lang, { fr: p.nameFr, ar: p.nameAr })}
                </h3>
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={10}
                      fill="#d4a5a5"
                      color="#d4a5a5"
                    />
                  ))}
                </div>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '15px',
                    color: 'var(--tb-accent-text)',
                  }}
                >
                  {tl(lang, { fr: 'Prix sur demande', ar: 'السعر عند الطلب' })}
                </span>
                <button
                  onClick={() => navigate('/accessoires')}
                  className="w-full mt-3"
                  style={{
                    height: '40px',
                    backgroundColor: 'var(--tb-text)',
                    color: 'var(--tb-bg)',
                    borderRadius: '8px',
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '12px',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#d4a5a5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--tb-text)';
                  }}
                >
                  {tl(lang, { fr: 'Voir le produit', ar: 'شوفي المنتج' })}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
