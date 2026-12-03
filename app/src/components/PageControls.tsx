import { useLocation, useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, User, UserCheck, ShoppingBag } from 'lucide-react';
import CurrencySwitcher from './CurrencySwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { useAccount } from '../context/AccountContext';
import { useCart } from '../context/CartContext';

/* Language, currency and theme controls for pages that don't render
   <Navigation>. The nav bar only exists on the home page, so on every other
   route these would be unreachable. Rendered globally from App, hidden on "/". */
export default function PageControls() {
  const { lang, isRTL } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { mode, openLogin } = useAccount();
  const { count, open: openCart } = useCart();

  if (location.pathname === '/') return null;

  const btn: React.CSSProperties = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--tb-text)',
    fontFamily: "'Inter', sans-serif",
    fontWeight: 500,
    fontSize: '12px',
    letterSpacing: '0.08em',
    padding: '6px 8px',
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.3s ease',
  };

  return (
    <div
      className="fixed flex items-center rounded-full shadow-lg"
      style={{
        top: '20px',
        [isRTL ? 'left' : 'right']: '20px',
        zIndex: 130,
        gap: '2px',
        padding: '4px 6px',
        backgroundColor: isDark ? 'rgba(26,26,26,0.9)' : 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${isDark ? '#2a2020' : '#f0e0e0'}`,
        flexDirection: isRTL ? 'row-reverse' : 'row',
      }}
    >
      <button
        onClick={openCart}
        style={{ ...btn, position: 'relative' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#d4a5a5'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = count > 0 ? '#d4a5a5' : 'var(--tb-text)'; }}
        aria-label={tl(lang, {
          fr: `Panier (${count})`, ar: `السلة (${count})`,
          tr: `Sepet (${count})`, ru: `Корзина (${count})`,
          de: `Warenkorb (${count})`, en: `Cart (${count})`,
          es: `Cesta (${count})`, it: `Carrello (${count})`,
        })}
      >
        <ShoppingBag size={16} color={count > 0 ? '#d4a5a5' : undefined} />
        {count > 0 && (
          <span
            style={{
              position: 'absolute', top: '-1px', [isRTL ? 'left' : 'right']: '-1px',
              minWidth: '15px', height: '15px', borderRadius: '999px',
              backgroundColor: '#d4a5a5', color: '#fff',
              fontSize: '9px', fontWeight: 600, lineHeight: '15px', textAlign: 'center',
              padding: '0 3px',
            }}
          >
            {count}
          </span>
        )}
      </button>
      <span style={{ width: '1px', height: '16px', backgroundColor: isDark ? '#2a2020' : '#f0e0e0' }} />
      {/* The nav bar - and with it the way into an account - only exists on
          the home page, so these pages need their own door. */}
      <button
        onClick={() => (mode === 'none' ? openLogin() : navigate('/rewards'))}
        style={btn}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#d4a5a5'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = mode === 'none' ? 'var(--tb-text)' : '#d4a5a5'; }}
        aria-label={mode === 'none'
          ? tl(lang, { fr: 'Se connecter', ar: 'تسجيل الدخول', tr: 'Giriş yap', ru: 'Войти', de: 'Anmelden', en: 'Sign in', es: 'Iniciar sesión', it: 'Accedi' })
          : tl(lang, { fr: 'Mon compte', ar: 'حسابي', tr: 'Hesabım', ru: 'Мой аккаунт', de: 'Mein Konto', en: 'My account', es: 'Mi cuenta', it: 'Il mio account' })}
      >
        {mode === 'none'
          ? <User size={16} />
          : <UserCheck size={16} color="#d4a5a5" />}
      </button>
      <span style={{ width: '1px', height: '16px', backgroundColor: isDark ? '#2a2020' : '#f0e0e0' }} />
      <LanguageSwitcher />
      <span style={{ width: '1px', height: '16px', backgroundColor: isDark ? '#2a2020' : '#f0e0e0' }} />
      <CurrencySwitcher />
      <span style={{ width: '1px', height: '16px', backgroundColor: isDark ? '#2a2020' : '#f0e0e0' }} />
      <button
        onClick={toggleTheme}
        style={btn}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#d4a5a5'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--tb-text)'; }}
        aria-label={tl(lang, { fr: 'Changer de thème', ar: 'تغيير المظهر' })}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </div>
  );
}
