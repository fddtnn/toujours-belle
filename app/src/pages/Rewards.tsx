import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import {
  Star, Heart, UserPlus, ShoppingBag, Calendar, MessageSquare,
  Check, Mail, FileText
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Footer from '../sections/Footer';
import LoyaltyCard from '../components/LoyaltyCard';
import { useAccount } from '../context/AccountContext';
import type { ClaimKey } from '../lib/loyalty';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

/* `claim` marks the handful of rewards a customer can give herself: no order
   is involved, so nothing has to be checked against a payment. Everything
   without it is credited by the shop after the fact.

   `url` opens in a new tab, so the page - and the points that just landed -
   stay where they are. The blog reward has none on purpose: there is no blog
   page yet, and sending her to another route would take her off this one. */
const waysToEarn: Array<{
  icon: typeof Star; points: string; labelFr: string; labelAr: string;
  /** Rewards paid in dinars rather than points - the referral. */
  unit?: 'TND';
  claim?: ClaimKey; url?: string;
}> = [
  { icon: FileText, points: '100', labelFr: 'Lire notre blog', labelAr: 'اقرأ مدونتنا', claim: 'blog' },
  /* Les trois « suivez-nous » attendent que la boutique ait des comptes
     (27/12/2026). Les proposer sans compte revenait a promettre cent points
     pour un lien mort : la cliente arrivait sur une page d'erreur et pouvait
     quand meme reclamer les points, que la boutique n'avait aucun moyen
     d'honorer.
     Les cles restent declarees dans lib/loyalty.ts et dans la fonction de
     la base : les points deja gagnes par une cliente restent donc valides,
     et il n'y a pas de migration a faire. Retirer les cles, elle, se paierait
     des deux cotes. Pour rallumer : remettre ces trois lignes et les adresses
     dans components/SocialLinks.tsx. */
  { icon: ShoppingBag, points: '200', labelFr: 'Après votre premier achat', labelAr: 'بعد أول عملية شراء' },
  { icon: Calendar, points: '500', labelFr: 'Célébrez votre anniversaire', labelAr: 'احتفل بعيد ميلادك' },
  { icon: MessageSquare, points: '300', labelFr: 'Écrivez un avis produit', labelAr: 'اكتب تقييم منتج' },
  { icon: Star, points: '1', labelFr: 'Par 1 TND dépensé', labelAr: 'عن كل 1 د.ت' },
  { icon: UserPlus, points: '45', unit: 'TND', labelFr: 'Parrainez une amie', labelAr: 'أحيلي صديقة' },
  { icon: Heart, points: '500', labelFr: 'Récompense anniversaire', labelAr: 'مكافأة الذكرى' },
];

interface Tier {
  name: string;
  nameAr: string;
  requirement: string;
  requirementAr: string;
  img: string;
  benefits: string[];
  benefitsAr: string[];
}

const tiers: Tier[] = [
  {
    name: 'Membre',
    nameAr: 'عضو',
    requirement: 'Pour celles qui commencent',
    requirementAr: 'لمن تبدأ رحلتها',
    img: '/images/tier-membre.jpg',
    benefits: [
      'Gagnez 1 point par 1 TND',
      '200 points après premier achat',
      '500 points anniversaire',
      '500 points de fidélité',
      '45 TND de récompense parrainage',
    ],
    benefitsAr: [
      '1 نقطة لكل 1 TND',
      '200 نقطة بعد أول عملية شراء',
      '500 نقطة عيد ميلاد',
      '500 نقطة ولاء',
      '45 TND مكافأة إحالة',
    ],
  },
  {
    name: 'Insider',
    nameAr: 'داخلية',
    requirement: 'Dépensez 400 TND',
    requirementAr: 'أنفقي 400 TND',
    img: '/images/tier-insider.jpg',
    benefits: [
      'Gagnez 1.25 point par 1 TND',
      '500 points de récompense',
      '625 points anniversaire',
      '500 points de fidélité',
      '45 TND de récompense parrainage',
    ],
    benefitsAr: [
      '1.25 نقطة لكل 1 TND',
      '500 نقطة مكافأة',
      '625 نقطة عيد ميلاد',
      '500 نقطة ولاء',
      '45 TND مكافأة إحالة',
    ],
  },
  {
    name: 'Icône',
    nameAr: 'أيقونة',
    requirement: 'Dépensez 1000 TND',
    requirementAr: 'أنفقي 1000 TND',
    img: '/images/tier-icone.jpg',
    benefits: [
      'Gagnez 1.5 point par 1 TND',
      '750 points de récompense',
      '750 points anniversaire',
      '500 points de fidélité',
      '45 TND de récompense parrainage',
    ],
    benefitsAr: [
      '1.5 نقطة لكل 1 TND',
      '750 نقطة مكافأة',
      '750 نقطة عيد ميلاد',
      '500 نقطة ولاء',
      '45 TND مكافأة إحالة',
    ],
  },
  {
    name: 'Cercle Privé',
    nameAr: 'الدائرة الخاصة',
    requirement: 'Dépensez 2000 TND',
    requirementAr: 'أنفقي 2000 TND',
    img: '/images/tier-cercle.jpg',
    benefits: [
      'Gagnez 2 points par 1 TND',
      '1000 points de récompense',
      '1000 points anniversaire',
      'Livraison express gratuite',
      '45 TND de récompense parrainage',
    ],
    benefitsAr: [
      'نقطتان لكل 1 TND',
      '1000 نقطة مكافأة',
      '1000 نقطة عيد ميلاد',
      'توصيل سريع مجاني',
      '45 TND مكافأة إحالة',
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function Rewards() {
  const { lang } = useLanguage();
  const { price: money } = useCurrency();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const { mode, openLogin, claim, claimed, claiming } = useAccount();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.rewards-reveal').forEach((el) => {
        gsap.fromTo(el,
          { y: 40, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          }
        );
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const t = {
    heroTitle: tl(lang, { fr: 'Toujours Belle Rewards', ar: 'مكافآت توجور بيل' }),
    heroSubtitle: tl(lang, {
    fr: 'De magnifiques cheveux, des récompenses encore plus belles. Profitez d\'avantages exclusifs à chaque achat !',
    ar: 'شعر رائع، مكافآت أجمل. استمتعي بمزايا حصرية مع كل عملية شراء!',
  }),
    join: tl(lang, { fr: 'Rejoindre', ar: 'انضمي' }),
    signIn: tl(lang, { fr: 'Connexion', ar: 'تسجيل الدخول' }),
    howItWorks: tl(lang, { fr: 'Comment ça marche', ar: 'كيف يعمل' }),
    step1: tl(lang, { fr: 'Rejoignez le club : Créez un compte et commencez à cumuler', ar: 'انضمي إلى النادي: أنشئي حساباً وابدئي بالتجميع' }),
    step2: tl(lang, { fr: 'Gagnez des points à votre façon : Achetez, célébrez votre anniversaire, parrainez une amie et plus', ar: 'اكسبي النقاط بطريقتك: تسوقي، احتفلي بعيد ميلادك، أحيلي صديقة وأكثر' }),
    step3: tl(lang, { fr: 'Débloquez des avantages exclusifs : Plus vous dépensez, plus vous montez en grade — meilleurs sont les avantages', ar: 'افتحي مزايا حصرية: كلما أنفقت أكثر، ارتفع مستواكِ — وتحسنت المكافآت' }),
    usePoints: tl(lang, { fr: 'Comment utiliser vos points', ar: 'كيف تستخدمين نقاطك' }),
    pointsEq: tl(lang, { fr: '100 POINTS = 1 TND', ar: '100 نقطة = 1 TND' }),
    redeemDesc: tl(lang, {
    fr: 'Utiliser vos points est facile ! Connectez-vous et choisissez une récompense éligible au moment de payer.',
    ar: 'استخدام نقاطك سهل! سجلي الدخول واختي مكافأة مؤهلة عند الدفع.',
  }),
    redeemBtn: tl(lang, { fr: 'Utiliser mes points', ar: 'استبدلي نقاطك' }),
    offLabel: tl(lang, { fr: 'OFF', ar: '\u062e\u0635\u0645', en: 'OFF', es: 'OFF', it: 'OFF', de: 'RABATT', tr: '\u0130ND\u0130R\u0130M', ru: '\u0421\u041a\u0418\u0414\u041a\u0410' }),
    pointsWord: tl(lang, { fr: 'points', ar: '\u0646\u0642\u0637\u0629', en: 'points', es: 'puntos', it: 'punti', de: 'Punkte', tr: 'puan', ru: '\u0431\u0430\u043b\u043b\u043e\u0432' }),
    earnPoints: tl(lang, { fr: 'Façons de gagner des points', ar: 'طرق كسب النقاط' }),
    vipTitle: tl(lang, { fr: 'Niveaux VIP', ar: 'مستويات النخبة' }),
    vipSubtitle: tl(lang, { fr: 'Plus vous dépensez, plus vous montez en grade', ar: 'كلما أنفقت أكثر، ارتفع مستواكِ' }),
    referTitle: tl(lang, { fr: 'Parrainez une amie', ar: 'أحيلي صديقة' }),
    referGiveGet: tl(lang, { fr: 'OFFREZ 45 TND, RECEVEZ 45 TND', ar: 'أعطي 45 TND، احصلي على 45 TND' }),
    referDesc: tl(lang, {
    fr: 'Partagez votre lien, elle obtient 45 TND de réduction sur sa première commande. Vous recevez 45 TND de récompense lorsqu\'elle achète.',
    ar: 'شاركي رابطك، تحصل صديقتك على خصم 45 TND على أول طلب. تحصلي على 45 TND مكافأة عند شرائها.',
  }),
    newsletter: tl(lang, {
    fr: 'Profitez d\'une remise exclusive + rejoignez la communauté Toujours Belle !',
    ar: 'احصلي على خصم حصري + انضمي إلى مجتمع توجور بيل!',
  }),
    emailPlaceholder: tl(lang, { fr: 'Votre adresse e-mail', ar: 'عنوان بريدك الإلكتروني' }),
    signUp: tl(lang, { fr: 'M\'inscrire', ar: 'سجلي' }),
    claimBtn: tl(lang, { fr: 'Récupérer', ar: 'احصلي عليها', tr: 'Al', ru: 'Получить', de: 'Einlösen', en: 'Claim', es: 'Reclamar', it: 'Riscuoti' }),
    claimedLbl: tl(lang, { fr: 'Obtenu', ar: 'تم الحصول عليها', tr: 'Alındı', ru: 'Получено', de: 'Erhalten', en: 'Claimed', es: 'Obtenido', it: 'Ottenuto' }),
    myAccount: tl(lang, { fr: 'Mon compte', ar: 'حسابي', tr: 'Hesabım', ru: 'Мой аккаунт', de: 'Mein Konto', en: 'My account', es: 'Mi cuenta', it: 'Il mio account' }),
  };

  /* Opening the link and crediting the points are one gesture: there is no
     way to check from here that she really followed the account, so the
     reward is for going there. The link opens in a new tab so the page -
     and the points that just landed - stay where they are. */
  const goToAccount = () => {
    const el = document.getElementById('compte');
    if (el) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 24, behavior: 'smooth' });
  };

  const handleClaim = (key: ClaimKey, url?: string) => {
    if (url) {
      if (url.startsWith('#')) navigate(url.slice(1));
      else window.open(url, '_blank', 'noopener,noreferrer');
    }
    void claim(key);
  };

  return (
    <div ref={pageRef} style={{ backgroundColor: 'var(--tb-bg)' }}>
      {/* ========== HERO BANNER ========== */}
      <section
        className="relative flex items-center justify-center text-center"
        style={{
          minHeight: '480px',
          background: `linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.55) 100%), url('/images/rewards-banner.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          padding: '120px 24px 80px',
        }}
      >
        <div className="rewards-reveal max-w-3xl mx-auto" style={{ position: 'relative', zIndex: 2 }}>
          <p
            className="uppercase tracking-widest mb-4"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: '#c8adad', fontWeight: 600, letterSpacing: '0.2em' }}
          >
            {tl(lang, { fr: 'PROGRAMME DE FIDÉLITÉ', ar: 'برنامج الولاء' })}
          </p>
          <h1
            className="mb-6"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(36px, 6vw, 64px)', color: '#ffffff', fontWeight: 400, lineHeight: 1.1, textShadow: '0 2px 20px rgba(0,0,0,0.3)' }}
          >
            {t.heroTitle}
          </h1>
          <p
            className="mb-10 max-w-xl mx-auto"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: '17px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, textShadow: '0 1px 10px rgba(0,0,0,0.3)' }}
          >
            {t.heroSubtitle}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            {mode === 'none' ? (
              <>
                <button
                  onClick={openLogin}
                  className="px-10 py-3.5 text-white transition-all duration-300 hover:opacity-90 hover:-translate-y-0.5"
                  style={{ backgroundColor: '#c8adad', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em', border: 'none', cursor: 'pointer' }}
                >
                  {t.join}
                </button>
                <button
                  onClick={openLogin}
                  className="px-10 py-3.5 transition-all duration-300 hover:-translate-y-0.5"
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.5)', color: '#ffffff', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em', backdropFilter: 'blur(4px)', cursor: 'pointer' }}
                >
                  {t.signIn}
                </button>
              </>
            ) : (
              <button
                onClick={goToAccount}
                className="px-10 py-3.5 text-white transition-all duration-300 hover:opacity-90 hover:-translate-y-0.5"
                style={{ backgroundColor: '#c8adad', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em', border: 'none', cursor: 'pointer' }}
              >
                {t.myAccount}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ========== HER OWN BALANCE ========== */}
      {mode !== 'none' && (
        <section id="compte" style={{ padding: '48px 24px 8px' }}>
          <LoyaltyCard />
        </section>
      )}

      {/* ========== HOW IT WORKS ========== */}
      <section style={{ backgroundColor: '#c8adad', padding: '36px 24px' }}>
        <h2
          className="text-center mb-12 rewards-reveal"
          style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--tb-bg-secondary)', fontWeight: 400 }}
        >
          {t.howItWorks}
        </h2>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {[
            { num: '01.', text: t.step1 },
            { num: '02.', text: t.step2 },
            { num: '03.', text: t.step3 },
          ].map((step) => (
            <div key={step.num} className="rewards-reveal text-center">
              <p
                className="mb-3"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: '40px', color: 'var(--tb-bg-secondary)', fontWeight: 300, lineHeight: 1 }}
              >
                {step.num}
              </p>
              <p
                style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: 'var(--tb-bg-secondary)', lineHeight: 1.7, opacity: 0.95 }}
              >
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ========== HOW TO USE POINTS ========== */}
      <section style={{ padding: '80px 24px' }}>
        <div className="max-w-6xl mx-auto">
          <h2
            className="rewards-reveal mb-2"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--tb-text)', fontWeight: 400 }}
          >
            {t.usePoints}
          </h2>

          <div className="rewards-reveal inline-block mb-6" style={{ backgroundColor: '#c8adad', padding: '8px 18px' }}>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-bg-secondary)', fontWeight: 600, letterSpacing: '0.1em' }}>
              {t.pointsEq}
            </p>
          </div>

          <p
            className="rewards-reveal mb-12"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', color: '#5a5a5a', lineHeight: 1.7 }}
          >
            {t.redeemDesc}
          </p>

          <div className="rewards-reveal mb-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { src: '/images/reward-2.jpg', tnd: 5, points: 500 },
                { src: '/images/reward-3.jpg', tnd: 10, points: 1000 },
                { src: '/images/reward-4.jpg', tnd: 15, points: 1500 },
                { src: '/images/reward-5.jpg', tnd: 20, points: 2000 },
              ].map((tier) => (
                <div
                  key={tier.points}
                  className="relative overflow-hidden rounded-xl"
                  style={{ aspectRatio: '3.4 / 1', backgroundColor: '#2b2320' }}
                >
                  <img
                    src={tier.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.28)' }} />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 sm:gap-3 px-2">
                    <span
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: 'clamp(17px, 1.7vw, 26px)',
                        color: '#ffffff',
                        fontWeight: 500,
                        lineHeight: 1.1,
                        textShadow: '0 1px 6px rgba(0,0,0,0.45)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {money(tier.tnd)} {t.offLabel}
                    </span>
                    <span style={{ width: '1px', height: '46%', flex: 'none', backgroundColor: 'rgba(255,255,255,0.7)' }} />
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 'clamp(10px, 0.95vw, 13px)',
                        color: '#ffffff',
                        fontWeight: 400,
                        textShadow: '0 1px 6px rgba(0,0,0,0.45)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tier.points} {t.pointsWord}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rewards-reveal text-center">
            <button
              onClick={mode === 'none' ? openLogin : goToAccount}
              className="px-12 py-4 text-white transition-all duration-300 hover:opacity-90"
              style={{ backgroundColor: 'var(--tb-text)', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em', border: 'none', cursor: 'pointer' }}
            >
              {t.redeemBtn}
            </button>
          </div>
        </div>
      </section>

      {/* ========== WAYS TO EARN ========== */}
      <section style={{ backgroundColor: '#c8adad', padding: '60px 24px' }}>
        <h2
          className="rewards-reveal text-center mb-14"
          style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--tb-bg-secondary)', fontWeight: 400 }}
        >
          {t.earnPoints}
        </h2>
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
          {waysToEarn.map((way, idx) => {
            const Icon = way.icon;
            const isClaimed = way.claim ? claimed(way.claim) : false;
            const busy = way.claim ? claiming === way.claim : false;
            return (
              <div key={idx} className="rewards-reveal text-center">
                <div
                  className="w-14 h-14 mx-auto mb-4 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: isClaimed ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.2)' }}
                >
                  {isClaimed
                    ? <Check size={24} color="var(--tb-bg-secondary)" />
                    : <Icon size={24} color="var(--tb-bg-secondary)" />}
                </div>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: 'var(--tb-bg-secondary)', fontWeight: 600, marginBottom: '4px' }}>
                  {way.points} {way.unit ?? tl(lang, { fr: (way.points === '1' ? 'Point' : 'Points'), ar: 'نقطة' })}
                </p>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.5 }}>
                  {tl(lang, { fr: way.labelFr, ar: way.labelAr })}
                </p>

                {/* A reward she can take right now. Signed out, the button
                    opens the login card first - there is nowhere to put the
                    points until she has said who she is, even as a guest. */}
                {way.claim && (
                  <button
                    onClick={() => (mode === 'none' ? openLogin() : handleClaim(way.claim!, way.url))}
                    disabled={isClaimed || busy}
                    className="transition-opacity duration-200 hover:opacity-85 disabled:cursor-default"
                    style={{
                      marginTop: '10px', padding: '7px 18px', borderRadius: '100px',
                      backgroundColor: isClaimed ? 'transparent' : 'var(--tb-bg-secondary)',
                      color: isClaimed ? 'var(--tb-bg-secondary)' : '#8a6a6a',
                      border: isClaimed ? '1px solid rgba(255,255,255,0.6)' : 'none',
                      fontFamily: "'Inter', sans-serif", fontSize: '12.5px', fontWeight: 600,
                      cursor: isClaimed ? 'default' : 'pointer',
                      opacity: busy ? 0.6 : 1,
                    }}
                  >
                    {isClaimed ? `✓ ${t.claimedLbl}` : t.claimBtn}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========== VIP TIERS ========== */}
      <section style={{ padding: '80px 24px' }}>
        <div className="max-w-7xl mx-auto">
          <h2
            className="rewards-reveal text-center mb-3"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(32px, 5vw, 48px)', color: 'var(--tb-text)', fontWeight: 400, fontStyle: 'italic' }}
          >
            {t.vipTitle}
          </h2>
          <p
            className="rewards-reveal text-center mb-14"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: 'var(--tb-text-muted)' }}
          >
            {t.vipSubtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className="rewards-reveal overflow-hidden"
                style={{ backgroundColor: 'var(--tb-bg-secondary)', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}
              >
                {/* Tier Header Image */}
                <div className="relative flex flex-col items-center justify-end text-center overflow-hidden" style={{ height: '260px' }}>
                  <img
                    src={tier.img}
                    alt={tier.name}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 100%)' }} />
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', color: 'var(--tb-bg-secondary)', fontWeight: 400, marginBottom: '2px' }}>
                    Toujours Belle {tl(lang, { fr: tier.name })}
                  </h3>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
                    {tl(lang, { fr: tier.requirement, ar: tier.requirementAr })}
                  </p>
                </div>

                {/* Benefits */}
                <div style={{ padding: '20px 0' }}>
                  {(tl(lang, { fr: tier.benefits, ar: tier.benefitsAr })).map((b, bIdx) => (
                    <div
                      key={bIdx}
                      className="flex items-center gap-3"
                      style={{
                        padding: '12px 20px',
                        borderBottom: bIdx < tier.benefits.length - 1 ? '1px solid var(--tb-border)' : 'none',
                      }}
                    >
                      <Check size={16} color="#c8adad" strokeWidth={3} />
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: '#4a4a4a', lineHeight: 1.5 }}>
                        {b}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== REFER A FRIEND ========== */}
      <section style={{ backgroundColor: '#f0e6e0', padding: '80px 24px' }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="rewards-reveal">
              <p
                className="mb-2"
                style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', color: '#8a5a5a', fontWeight: 500, fontStyle: 'italic' }}
              >
                {t.referTitle}
              </p>
              <h3
                className="mb-5"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: 'clamp(24px, 3.5vw, 36px)', color: '#8a5a5a', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}
              >
                {t.referGiveGet}
              </h3>
              <p
                className="mb-8"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: '#3a3a3a', lineHeight: 1.7 }}
              >
                {t.referDesc}
              </p>
              <div className="flex items-center gap-4 flex-wrap">
                <button
                  onClick={mode === 'none' ? openLogin : goToAccount}
                  className="px-8 py-3 text-white transition-all duration-300 hover:opacity-90"
                  style={{ backgroundColor: '#c8adad', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
                >
                  {mode === 'none' ? t.join : t.myAccount}
                </button>
                {mode === 'none' && (
                  <button
                    onClick={openLogin}
                    className="px-8 py-3 transition-all duration-300"
                    style={{ backgroundColor: 'transparent', border: '2px solid var(--tb-text)', color: 'var(--tb-text)', fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
                  >
                    {t.signIn}
                  </button>
                )}
              </div>
            </div>

            <div className="rewards-reveal flex items-center justify-center">
              <img
                src="/images/refer-friend.jpg"
                alt="Refer a friend"
                className="w-full max-w-md rounded-2xl"
                style={{ objectFit: 'contain', maxHeight: '580px' }}
              loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* ========== NEWSLETTER ========== */}
      <section style={{ padding: '60px 24px', borderTop: '1px solid var(--tb-border)' }}>
        <div className="rewards-reveal max-w-xl mx-auto text-center">
          <p
            className="mb-6"
            style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', color: '#5a5a5a' }}
          >
            {t.newsletter}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Mail size={18} color="var(--tb-text-muted)" className="absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                className="w-full rounded-lg"
                style={{
                  padding: '14px 16px 14px 44px',
                  border: '1px solid #e0d0d0',
                  backgroundColor: 'var(--tb-bg-secondary)',
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '14px',
                  color: 'var(--tb-text)',
                  outline: 'none',
                }}
              />
            </div>
            <button
              className="px-8 py-3.5 text-white transition-all duration-300 hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: '#c8adad', fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}
            >
              {t.signUp}
            </button>
          </div>
        </div>
      </section>

      {/* ========== INFORMATIONS RÉCOMPENSES ========== */}
      <section style={{ padding: '60px 24px', borderTop: '1px solid var(--tb-border)' }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="rewards-reveal text-center mb-12"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(24px, 3.5vw, 36px)', color: 'var(--tb-text)', fontWeight: 400 }}
          >
            {tl(lang, { fr: 'Informations Récompenses', ar: 'معلومات المكافآت' })}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Comment ça marche */}
            <div className="rewards-reveal">
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: 'var(--tb-text)', marginBottom: '12px' }}>
                {tl(lang, { fr: 'Comment fonctionne le programme ?', ar: 'كيف يعمل البرنامج؟' })}
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
    fr: 'Notre programme de fidélité vous permet de cumuler des points à chaque achat. 100 points = 1 TND de réduction. Vous pouvez également gagner des points en célébrant votre anniversaire, en parrainant une amie, en écrivant un avis ou en nous suivant sur les réseaux sociaux.',
    ar: 'يتيح لك برنامج الولاء تجميع النقاط مع كل عملية شراء. 100 نقطة = 1 TND خصم. يمكنك أيضًا كسب النقاط بالاحتفال بعيد ميلادك، وإحالة صديقة، وكتابة تقييم، أو متابعتنا على وسائل التواصل الاجتماعي.',
  })}
              </p>
            </div>

            {/* Utiliser les points */}
            <div className="rewards-reveal">
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: 'var(--tb-text)', marginBottom: '12px' }}>
                {tl(lang, { fr: 'Comment utiliser mes points ?', ar: 'كيف أستخدم نقاطي؟' })}
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
    fr: 'Connectez-vous à votre compte et choisissez une récompense éligible au moment de payer. Vous pouvez échanger vos points contre des réductions de 15 TND, 30 TND, 45 TND ou 60 TND selon le nombre de points cumulés.',
    ar: 'سجلي الدخول إلى حسابك واختي مكافأة مؤهلة عند الدفع. يمكنك استبدال نقاطك بخصومات 15 TND أو 30 TND أو 45 TND أو 60 TND حسب عدد النقاط المجمعة.',
  })}
              </p>
            </div>

            {/* Niveaux VIP */}
            <div className="rewards-reveal">
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: 'var(--tb-text)', marginBottom: '12px' }}>
                {tl(lang, { fr: 'Les niveaux VIP', ar: 'مستويات النخبة' })}
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
    fr: 'Plus vous dépensez, plus vous montez en grade ! Du niveau Membre au Cercle Privé, chaque palier débloque des avantages exclusifs : plus de points par TND dépensé, des récompenses anniversaire plus importantes et la livraison express gratuite pour nos clientes les plus fidèles.',
    ar: 'كلما أنفقت أكثر، ارتفع مستواكِ! من مستوى العضو إلى الدائرة الخاصة، يفتح كل مستوى مزايا حصرية: نقاط أكثر لكل TND، مكافآت عيد ميلاد أكبر، وتوصيل سريع مجاني لعملائنا الأكثر ولاءً.',
  })}
              </p>
            </div>

            {/* Parrainage */}
            <div className="rewards-reveal">
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: 'var(--tb-text)', marginBottom: '12px' }}>
                {tl(lang, { fr: 'Parrainez une amie', ar: 'أحيلي صديقة' })}
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
    fr: 'Partagez votre lien de parrainage avec une amie. Elle reçoit 45 TND de réduction sur sa première commande, et vous recevez 45 TND de récompense dès qu\'elle effectue son achat. C\'est gagnant-gagnant !',
    ar: 'شاركي رابط الإحالة مع صديقة. تحصل على خصم 45 TND على أول طلب، وتحصلين على 45 TND مكافأة بمجرد قيامها بالشراء. إنه ربح مزدوج!',
  })}
              </p>
            </div>

            {/* Conditions */}
            <div className="rewards-reveal">
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: 'var(--tb-text)', marginBottom: '12px' }}>
                {tl(lang, { fr: 'Conditions générales', ar: 'الشروط العامة' })}
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
    fr: 'Les points sont valables pendant 12 mois à compter de leur date d\'attribution. Les récompenses ne sont pas cumulables avec d\'autres offres promotionnelles. Un compte client est nécessaire pour cumuler et utiliser des points. Toujours Belle se réserve le droit de modifier le programme à tout moment.',
    ar: 'النقاط صالحة لمدة 12 شهرًا من تاريخ الحصول عليها. المكافآت غير قابلة للجمع مع عروض ترويجية أخرى. يُشترط وجود حساب عميل لتجميع واستخدام النقاط. تحتفظ Toujours Belle بالحق في تعديل البرنامج في أي وقت.',
  })}
              </p>
            </div>

            {/* Contact */}
            <div className="rewards-reveal">
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '18px', color: 'var(--tb-text)', marginBottom: '12px' }}>
                {tl(lang, { fr: 'Une question ?', ar: 'هل لديكِ سؤال؟' })}
              </h3>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
    fr: 'Notre équipe est à votre disposition pour toute question concernant le programme de fidélité. Contactez-nous par email à support@toujourbelle.com ou via WhatsApp. Nous vous répondrons dans les plus brefs délais.',
    ar: 'فريقنا جاهز لأي استفسار حول برنامج الولاء. تواصلي معنا عبر البريد الإلكتروني support@toujourbelle.com أو واتساب. سنجيبكِ في أقرب وقت.',
  })}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Back link */}
      <div className="max-w-7xl mx-auto px-6 py-6">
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
