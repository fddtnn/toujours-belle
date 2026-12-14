import { useEffect, useRef, useState } from 'react';
import { SocialRow, WHATSAPP_DISPLAY } from '../components/SocialLinks';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const { lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const newsletterRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (newsletterRef.current) {
        gsap.fromTo(newsletterRef.current, { opacity: 0, y: 30 }, {
          opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: newsletterRef.current, start: 'top 80%' },
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubscribed(true); setEmail(''); }
  };

  return (
    <section ref={sectionRef} id="footer" className="relative w-full" style={{ zIndex: 1 }}>
      {/* Newsletter */}
      <div ref={newsletterRef} style={{ backgroundColor: '#1a1a1a', padding: '100px 40px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#faf6f4', marginBottom: '12px' }}>
          {tl(lang, { fr: 'Rejoignez Notre Communauté', ar: 'انضمي إلى مجتمعنا' })}
        </h2>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', color: '#d4a5a5', marginBottom: '8px' }}>
          {tl(lang, { fr: '10% de réduction sur votre première commande', ar: 'خصم 10٪ على طلبكِ الأول' })}
        </p>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: '#8a8a8a', maxWidth: '480px', margin: '0 auto 28px', lineHeight: 1.6 }}>
          {tl(lang, { fr: 'Inscrivez-vous pour recevoir nos offres exclusives et découvrir nos nouvelles collections.', ar: 'سجلي للحصول على عروضنا الحصرية واكتشاف مجموعاتنا الجديدة.' })}
        </p>

        {subscribed ? (
          <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '14px', color: 'var(--tb-accent-text)' }}>
            {tl(lang, { fr: 'Merci ! Vérifiez votre email ✓', ar: 'شكرًا! تحققي من بريدكِ ✓' })}
          </p>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={tl(lang, { fr: 'Votre adresse email', ar: 'بريدكِ الإلكتروني' })}
              required
              style={{
                width: '100%', maxWidth: '320px', padding: '14px 24px', borderRadius: '100px',
                backgroundColor: 'rgba(250,246,244,0.1)', border: '1px solid rgba(250,246,244,0.2)',
                color: '#faf6f4', fontFamily: "'Inter', sans-serif", fontSize: '14px', outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '14px 32px', borderRadius: '100px', backgroundColor: '#d4a5a5', color: '#1a1a1a',
                fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '13px', letterSpacing: '0.08em',
                textTransform: 'uppercase', border: 'none', cursor: 'pointer', transition: 'all 0.3s ease',
                whiteSpace: 'nowrap',
              }}
              className="hover:brightness-110"
            >
              {tl(lang, { fr: "S'inscrire", ar: 'اشتركي' })}
            </button>
          </form>
        )}
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#8a8a8a', marginTop: '12px' }}>
          {tl(lang, { fr: 'Nous respectons votre vie privée. Désabonnement en un clic.', ar: 'نحترم خصوصيتكِ. يمكنكِ إلغاء الاشتراك بنقرة واحدة.' })}
        </p>
      </div>

      {/* Footer */}
      <footer className="transition-colors duration-500" style={{ backgroundColor: 'var(--tb-bg)', padding: '60px 40px 30px' }}>
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
            {/* Brand */}
            <div>
              <p className="flex items-center gap-2" style={{ marginBottom: '0px' }}>
                <img src="/images/tb-logo-footer.png" alt="Toujours Belle" style={{ height: '180px', width: 'auto', objectFit: 'contain' }} loading="lazy" />
              </p>

              {/* Social Icons */}
              <div className="flex items-center gap-3">
                <SocialRow gap={12} />
              </div>

            </div>

            {/* Boutique */}
            <div>
              <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--tb-text)', marginBottom: '16px' }}>
                {tl(lang, { fr: 'Boutique', ar: 'المتجر' })}
              </p>
              <ul className="space-y-2">
                {[
                  { fr: 'Cheveux Lisses', ar: 'شعر ناعم', href: '#hair-types' },
                  { fr: 'Cheveux Boucles - frange', ar: 'شعر مموج', href: '#hair-types' },
                  { fr: 'Cheveux Crepus - Rajout frontale', ar: 'شعر مجعد', href: '#hair-types' },
                  { fr: 'Cheveux Ondulé - perruque', ar: 'شعر أفرو', href: '#hair-types' },
                  { fr: 'Tous les Produits', ar: 'جميع المنتجات', href: '/perruques-long' },
                ].map((link) => (
                  <li key={link.fr}>
                    <a href={link.href} onClick={(e) => { e.preventDefault(); document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#d4a5a5] transition-colors" style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', textDecoration: 'none' }}>
                      {tl(lang, { fr: link.fr, ar: link.ar })}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Informations */}
            <div>
              <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--tb-text)', marginBottom: '16px' }}>
                {tl(lang, { fr: 'Informations', ar: 'معلومات' })}
              </p>
              <ul className="space-y-2">
                {[
                  { fr: 'À Propos', ar: 'من نحن', href: '#about' },
                  { fr: 'Témoignages', ar: 'آراء العملاء', href: '#testimonials' },
                  { fr: 'FAQ', ar: 'الأسئلة', href: '/faq' },
                  { fr: 'Récompenses', ar: 'المكافآت', href: '/rewards' },
                ].map((link) => (
                  <li key={link.fr}>
                    <a href={link.href} onClick={(e) => { e.preventDefault(); if (link.href.startsWith('/')) navigate(link.href); else document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#d4a5a5] transition-colors" style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', textDecoration: 'none', cursor: 'pointer' }}>
                      {tl(lang, { fr: link.fr, ar: link.ar })}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Aide */}
            <div>
              <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--tb-text)', marginBottom: '16px' }}>
                {tl(lang, { fr: 'Aide', ar: 'مساعدة' })}
              </p>
              <ul className="space-y-2">
                {[
                  { fr: 'Livraison', ar: 'التوصيل', href: '/livraison' },
                  { fr: 'Contact', ar: 'تواصل', href: '#footer' },
                  { fr: 'Conditions Générales', ar: 'الشروط العامة', href: '/conditions' },
                  { fr: 'Une réclamation', ar: 'شكوى', href: '/reclamation' },
                ].map((link) => (
                  <li key={link.fr}>
                    {/* A route navigates; a hash scrolls, the way the other
                        columns do, so no entry here is left without a target. */}
                    <a href={link.href} onClick={(e) => { e.preventDefault(); if (link.href.startsWith('/')) navigate(link.href); else document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-[#d4a5a5] transition-colors" style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', textDecoration: 'none', cursor: 'pointer' }}>
                      {tl(lang, { fr: link.fr, ar: link.ar })}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--tb-text)', marginBottom: '16px' }}>
                {tl(lang, { fr: 'Contact', ar: 'تواصل' })}
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                  <Mail size={14} color="#d4a5a5" />
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)' }}>support@toujourbelle.com</span>
                </div>
                <div className="flex items-center gap-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                  <WhatsAppIcon />
                  {/* the logo already says which app it is; the row
                      carries the number instead of repeating the name */}
                  <span dir="ltr" style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)' }}>{WHATSAPP_DISPLAY}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors duration-500" style={{ borderTop: '1px solid var(--tb-border)', flexDirection: isRTL ? 'row-reverse' : undefined }}>
            <div className="flex flex-col gap-1" style={{ textAlign: isRTL ? 'right' : 'left' }}>
              <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: '12px', color: 'var(--tb-text-muted)' }}>
                © {new Date().getFullYear()} Toujours Belle. {tl(lang, { fr: 'Tous droits réservés.', ar: 'جميع الحقوق محفوظة.' })}
              </p>
              {/* the studio's own credit; it stays in English in every
                  language, the way a maker's mark does */}
              <a
                href="https://wa.me/966566355615"
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: '12px', color: 'var(--tb-text-muted)', textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer', alignSelf: isRTL ? 'flex-end' : 'flex-start' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#d4a5a5'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--tb-text-muted)'; }}
              >
                Powered by FDD team
              </a>
            </div>
            {/* Payment Methods */}
            <img
              src="/images/payment-footer.jpg"
              alt="Payment methods"
              className="h-11 sm:h-14 object-contain rounded-md"
              style={{ display: 'block' }}
            loading="lazy" />
            <div className="flex items-center gap-4" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}>{tl(lang, { fr: 'Conditions', ar: 'الشروط' })}</span>
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}>{tl(lang, { fr: 'Confidentialité', ar: 'الخصوصية' })}</span>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#d4a5a5">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}


