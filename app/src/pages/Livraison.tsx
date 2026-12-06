/* The delivery page: the site header, then the delivery terms themselves,
 * which live in sections/DeliveryTerms so the home page can show the same
 * block. The menu's "Livraison" entry opens this route.
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useGoBack } from '../components/BackButton';
import { Sparkles, ArrowLeft } from 'lucide-react';
import DeliveryTerms from '../sections/DeliveryTerms';

export default function Livraison() {
  const { lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const goBack = useGoBack();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div style={{ backgroundColor: 'var(--tb-bg)', minHeight: '100vh' }}>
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

      <div className="pt-20 pb-10">
        <DeliveryTerms />
      </div>
    </div>
  );
}
