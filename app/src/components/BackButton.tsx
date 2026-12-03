import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useLanguage, tl } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

/* Going back, from anywhere.

   Most pages had no way back at all: the nav bar only exists on the home
   page, so on a product grid, the accessories, the privacy text or a 404 the
   only way out was the browser's own button - which a phone keyboard or a
   standalone window may not show.

   A page opened straight from a link or a bookmark has nothing of ours
   behind it, and going back there would leave the site. react-router keeps
   its position in the history stack in `history.state.idx`, counting from 0
   at the entry the session started on - so anything above 0 means there is
   one of our pages to return to. (The location key is not a substitute: an
   entry the browser creates itself, by a changed fragment, keeps the key
   "default" even though it sits on top of real history.) */
export function useGoBack() {
  const navigate = useNavigate();
  return useCallback(() => {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof idx === 'number' && idx > 0) navigate(-1);
    else navigate('/');
  }, [navigate]);
}

export function useBackLabel() {
  const { lang } = useLanguage();
  return tl(lang, {
    fr: 'Retour', ar: 'رجوع', tr: 'Geri', ru: 'Назад',
    de: 'Zurück', en: 'Back', es: 'Volver', it: 'Indietro',
  });
}

/* FAQ and Conditions draw their own full-width bar across the top with a back
   button already in it; a floating one would land on top of it. The home page
   has the nav bar. Everywhere else, this is the only way back. */
const HAS_ITS_OWN = new Set(['/', '/faq', '/conditions']);

export default function BackButton() {
  const { isRTL } = useLanguage();
  const { isDark } = useTheme();
  const location = useLocation();
  const goBack = useGoBack();
  const label = useBackLabel();

  if (HAS_ITS_OWN.has(location.pathname)) return null;

  return (
    <button
      onClick={goBack}
      aria-label={label}
      className="fixed flex items-center rounded-full shadow-lg transition-colors"
      style={{
        top: '20px',
        /* The language/currency cluster sits on the other side, so these two
           never meet - in either writing direction. */
        [isRTL ? 'right' : 'left']: '20px',
        zIndex: 130,
        gap: '7px',
        padding: '9px 16px 9px 13px',
        minHeight: '44px',
        backgroundColor: isDark ? 'rgba(26,26,26,0.9)' : 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${isDark ? '#2a2020' : '#f0e0e0'}`,
        color: 'var(--tb-text)',
        fontFamily: "'Inter', sans-serif",
        fontWeight: 500,
        fontSize: '13px',
        letterSpacing: '0.04em',
        cursor: 'pointer',
        flexDirection: isRTL ? 'row-reverse' : 'row',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = '#d4a5a5'; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--tb-text)'; }}
    >
      <ArrowLeft size={17} style={{ transform: isRTL ? 'rotate(180deg)' : undefined }} />
      {label}
    </button>
  );
}
