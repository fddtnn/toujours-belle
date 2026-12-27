import { useEffect, useCallback, useRef } from 'react';
import { Routes, Route, useNavigate } from 'react-router';
import './App.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { AccountProvider, useAccount } from './context/AccountContext';

import AnnouncementBar from './components/AnnouncementBar';
import TrustBar from './components/TrustBar';
import Navigation from './components/Navigation';
import CartDrawer from './components/CartDrawer';
import { CartProvider, useCart } from './context/CartContext';
import useSeo from './seo/useSeo';
import { recordVisit } from './lib/analytics';
import WhatsAppButton from './components/WhatsAppButton';
import OnlineOnlyNotice from './components/OnlineOnlyNotice';
import PageControls from './components/PageControls';
import BackButton from './components/BackButton';
import BackToTop from './components/BackToTop';
import Hero from './sections/Hero';
import FeaturedProducts from './components/FeaturedProducts';
import HairTypes from './sections/HairTypes';
import PromoBanner from './components/PromoBanner';
import ColorSelection from './sections/ColorSelection';
import About from './sections/About';
import SalonVideo from './sections/SalonVideo';
import DeliveryTerms from './sections/DeliveryTerms';
import TrustStrip from './components/TrustStrip';
import Testimonials from './sections/Testimonials';
import Haircare from './sections/Haircare';
import Footer from './sections/Footer';
import FAQ from './pages/FAQ';
import Conditions from './pages/Conditions';
import Livraison from './pages/Livraison';
import Login from "./pages/Login"
import LoginModal from './components/LoginModal';
import NotFound from "./pages/NotFound"
import Rewards from './pages/Rewards';
import VirtualHairTryOn from './hair-tryon/VirtualHairTryOn';
import Wedding from './pages/Wedding';
import Privacy from './pages/Privacy';
import Reclamation from './pages/Reclamation';
import EGiftCards from './pages/EGiftCards';
import Perruques from './pages/Perruques';
import PerruquesMiLong from './pages/PerruquesMiLong';
import PerruquesGarcon from './pages/PerruquesGarcon';
import Accessoires from './pages/Accessoires';
import PerruquesLong from './pages/PerruquesLong';
import PerruquesExtraLong from './pages/PerruquesExtraLong';
import PerruquesCarreLong from './pages/PerruquesCarreLong';
import PerruquesTopper from './pages/PerruquesTopper';
import PerruquesDemi from './pages/PerruquesDemi';
import PerruquesFranges from './pages/PerruquesFranges';
import PerruquesSecretVolume from './pages/PerruquesSecretVolume';
import PerruquesChignons from './pages/PerruquesChignons';
import PerruquesQueues from './pages/PerruquesQueues';
import PerruquesExtensions from './pages/PerruquesExtensions';
import PerruquesFrontaux from './pages/PerruquesFrontaux';
import Resultats from './pages/Resultats';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import ImageGuard from './components/ImageGuard';

gsap.registerPlugin(ScrollTrigger);

function HomePage() {
  /* The cart is shared with every other route now, so the home page only
     reads it. */
  const { count: cartCount, open: openCart } = useCart();
  const { openLogin, mode } = useAccount();
  const navigate = useNavigate();
  /* Signed in - even as a guest - the person icon is no longer a way in; it
     is the way to her points. */
  const handleAccount = () => (mode === 'none' ? openLogin() : navigate('/rewards'));
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Smooth scroll is scroll-jacking: honour the OS "reduce motion" setting.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    lenisRef.current = lenis;
    (window as unknown as { __lenis?: unknown }).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    return () => { lenis.destroy(); lenisRef.current = null; delete (window as unknown as { __lenis?: unknown }).__lenis; };
  }, []);

  /* The home page's panels used to scroll to a demo product block further
     down; they now open the catalogue, which is where the real wigs are. */
  const goToCatalogue = useCallback(() => navigate('/perruques-long'), [navigate]);

  return (
    <>
      <AnnouncementBar />
      <TrustBar />
      <div style={{ height: '76px' }} />
      <Navigation cartCount={cartCount} onCartClick={openCart} onLoginClick={handleAccount} />

      <main>
        <Hero />
        <FeaturedProducts onSelectType={goToCatalogue} />
        <HairTypes onSelectType={goToCatalogue} />
        <PromoBanner />
        <ColorSelection />
        <TrustStrip />
        <About />
        <SalonVideo />
        <DeliveryTerms />
        <Testimonials />
        <Haircare />
        <Footer />
      </main>

      <BackToTop />
    </>
  );
}

/* One login card for the whole site. It used to live inside the home page,
   which meant the Rewards page could show a "Rejoindre" button that did
   nothing: there was no card on that route to open. */
function GlobalLoginModal() {
  const { loginOpen, closeLogin } = useAccount();
  return <LoginModal isOpen={loginOpen} onClose={closeLogin} />;
}

/* One cart drawer for the whole site, for the same reason. */
function GlobalCartDrawer() {
  const { openLogin } = useAccount();
  return <CartDrawer onLoginClick={openLogin} />;
}

export default function App() {
  /* La tete du document suit la page affichee : sans cela, le titre de la
     page d'arrivee resterait dans l'onglet toute la visite. */
  useSeo();

  /* One line in the audience table per visit, so the shop can see how many
     people came, from where and on what. It writes nothing identifying and
     calls no outside service - see lib/analytics.ts. */
  useEffect(() => { void recordVisit(); }, []);

  return (
    <ThemeProvider>
    <LanguageProvider>
    <CurrencyProvider>
    <AccountProvider>
    <CartProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/conditions" element={<Conditions />} />
        <Route path="/livraison" element={<Livraison />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/try-on" element={<VirtualHairTryOn />} />
        <Route path="/wedding" element={<Wedding />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/reclamation" element={<Reclamation />} />
        <Route path="/e-gift-cards" element={<EGiftCards />} />
        <Route path="/perruques" element={<Perruques />} />
        <Route path="/perruques-garcon" element={<PerruquesGarcon />} />
        <Route path="/perruques-mi-long" element={<PerruquesMiLong />} />
        <Route path="/perruques-long" element={<PerruquesLong />} />
        <Route path="/perruques-extra-long" element={<PerruquesExtraLong />} />
        <Route path="/perruques-carre-long" element={<PerruquesCarreLong />} />
        <Route path="/topper" element={<PerruquesTopper />} />
        <Route path="/demi-perruques" element={<PerruquesDemi />} />
        <Route path="/franges" element={<PerruquesFranges />} />
        <Route path="/secret-volume" element={<PerruquesSecretVolume />} />
        <Route path="/chignons" element={<PerruquesChignons />} />
        <Route path="/queues" element={<PerruquesQueues />} />
        <Route path="/extensions" element={<PerruquesExtensions />} />
        <Route path="/frontaux" element={<PerruquesFrontaux />} />
        <Route path="/resultats" element={<Resultats />} />
        <Route path="/accessoires" element={<Accessoires />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <OnlineOnlyNotice />
      <BackButton />
      <ImageGuard />
      <PageControls />
      <WhatsAppButton />
      <GlobalLoginModal />
      <GlobalCartDrawer />
    </CartProvider>
    </AccountProvider>
    </CurrencyProvider>
    </LanguageProvider>
    </ThemeProvider>
  );
}
