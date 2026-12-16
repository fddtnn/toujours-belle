import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';
import { WHATSAPP } from '../components/SocialLinks';
import { sendOrderEmail, orderText, emailConfigured, type OrderDetails } from '../lib/orderEmail';
import { saveOrder } from '../lib/shopDb';
import { MapPin, Phone, User, Home, StickyNote, Check, Package, Truck, MessageCircle, Mail, Info } from 'lucide-react';
import gsap from 'gsap';
import CompleteOrderButton from '../components/CompleteOrderButton';

/* Checkout, in two steps on one route.
 *
 * Step one takes where the order is going. Step two confirms it, with a
 * parcel closing itself, and says that someone will call to settle payment -
 * nothing is charged here, so the page must not look like it was.
 *
 * One route rather than two because the order has to survive the step
 * change: a second route would either lose it on a refresh or need it
 * copied into storage first, and the basket is cleared the moment the
 * order goes out.
 */

type Field = 'name' | 'phone' | 'whatsapp' | 'email' | 'city' | 'address' | 'note';

const LABELS: Record<Field, { fr: string; ar: string }> = {
  name: { fr: 'Nom complet', ar: 'الاسم الكامل' },
  phone: { fr: 'Téléphone', ar: 'رقم الهاتف' },
  whatsapp: { fr: 'WhatsApp', ar: 'واتساب' },
  email: { fr: 'E-mail', ar: 'البريد الإلكتروني' },
  city: { fr: 'Ville', ar: 'المدينة' },
  address: { fr: 'Adresse', ar: 'العنوان' },
  note: { fr: 'Note (facultatif)', ar: 'ملاحظة (اختياري)' },
};

const PLACEHOLDER: Record<Field, { fr: string; ar: string }> = {
  name: { fr: 'Prénom et nom', ar: 'الاسم واللقب' },
  phone: { fr: '00 000 000', ar: '00 000 000' },
  whatsapp: { fr: '+216 00 000 000', ar: '+216 00 000 000' },
  email: { fr: 'vous@exemple.com', ar: 'you@example.com' },
  city: { fr: 'Tunis, Ben Arous, Sfax…', ar: 'تونس، بن عروس، صفاقس…' },
  address: { fr: 'Rue, quartier, point de repère', ar: 'الشارع، الحي، علامة مميزة' },
  note: {
    fr: 'Un horaire qui vous arrange, une précision pour la livraison…',
    ar: 'وقت يناسبكِ، أو تفصيل يخص التوصيل…',
  },
};

const ICON: Record<Field, typeof User> = {
  name: User,
  phone: Phone,
  whatsapp: MessageCircle,
  email: Mail,
  city: MapPin,
  address: Home,
  note: StickyNote,
};

/* A parcel that closes itself: two flaps fold in, a ribbon draws across, the
   whole thing settles. Transform and opacity only, so it costs a compositor
   frame rather than a layout, and it is skipped outright for anyone who
   asked for less motion. */
function Parcel() {
  const root = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => el.querySelector(s);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set([q('#flapL'), q('#flapR'), q('#ribbon'), q('#spark')], {
        opacity: 1, scaleY: 1, scaleX: 1, drawSVG: undefined,
      });
      return;
    }
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(q('#box'), { scaleY: 0.6, opacity: 0, transformOrigin: '50% 100%', duration: 0.5, ease: 'back.out(1.6)' })
      .from(q('#flapL'), { rotation: -78, transformOrigin: '100% 100%', duration: 0.45, ease: 'power2.out' }, '-=0.1')
      .from(q('#flapR'), { rotation: 78, transformOrigin: '0% 100%', duration: 0.45, ease: 'power2.out' }, '<')
      .from(q('#ribbon'), { scaleX: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'power2.inOut' }, '-=0.1')
      .from(q('#knot'), { scale: 0, transformOrigin: '50% 50%', duration: 0.3, ease: 'back.out(2.4)' }, '-=0.05')
      .from(q('#spark'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.45, stagger: 0.07, ease: 'power2.out' }, '-=0.2')
      .to(q('#box'), { y: -4, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    return () => { tl.kill(); };
  }, []);

  return (
    <svg ref={root} width="140" height="124" viewBox="0 0 140 124" aria-hidden="true">
      <g id="spark" fill="#d4a5a5">
        <circle cx="18" cy="26" r="3" />
        <circle cx="124" cy="34" r="2.4" />
        <circle cx="30" cy="96" r="2" />
        <circle cx="116" cy="92" r="2.8" />
      </g>
      <g id="box">
        <rect x="30" y="46" width="80" height="58" rx="6" fill="#f3e1dd" stroke="#d4a5a5" strokeWidth="2" />
        <rect id="flapL" x="30" y="36" width="40" height="12" rx="3" fill="#e8cfca" stroke="#d4a5a5" strokeWidth="2" />
        <rect id="flapR" x="70" y="36" width="40" height="12" rx="3" fill="#e8cfca" stroke="#d4a5a5" strokeWidth="2" />
        <rect id="ribbon" x="30" y="66" width="80" height="9" fill="#d4a5a5" />
        <circle id="knot" cx="70" cy="70" r="8" fill="#c08f8f" />
      </g>
    </svg>
  );
}

export default function Checkout() {
  const { lang, isRTL } = useLanguage();
  const { price: money } = useCurrency();
  const { items, total, clear } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState<Record<Field, string>>({
    name: '', phone: '', whatsapp: '', email: '', city: '', address: '', note: '',
  });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  /* The terms have to be accepted before an order can leave - unticked, the
     confirm button refuses to start and says why. */
  const [cgv, setCgv] = useState(false);
  const [cgvTouched, setCgvTouched] = useState(false);
  const [done, setDone] = useState(false);
  /* the basket is cleared when the order goes out, so the confirmation keeps
     its own copy to show */
  const [placed, setPlaced] = useState<OrderDetails | null>(null);

  /* Un numero de commande, tire ici et non dans la base. La base en
     donnerait un suivi, plus joli, mais il n'existerait qu'apres
     l'enregistrement - donc apres l'envoi de l'e-mail, qui ne pourrait
     pas le porter. Tire au depart, le meme numero part partout a la fois.
     Six caracteres sur trente-six : deux milliards de combinaisons, et la
     meme forme que les numeros de reclamation, pour n'avoir qu'une seule
     facon de nommer les choses. */
  const [ref] = useState(() => {
    const brut = (crypto.randomUUID?.() || Math.random().toString(36)).replace(/[^a-z0-9]/gi, '');
    return 'TB-' + brut.slice(0, 6).toUpperCase();
  });

  const required: Field[] = ['name', 'phone', 'whatsapp', 'email', 'city', 'address'];
  const missing = required.filter((f) => !form[f].trim());

  /* Deux champs ne se contentent pas d'etre remplis : mal ecrits, ils ne
     menent nulle part. Un WhatsApp hors de Tunisie sans indicatif ne sonne
     chez personne, et une adresse sans @ ne recoit rien. On verifie donc
     la forme, pas seulement la presence. */
  const chiffres = (v: string) => (v.match(/\d/g) || []).length;
  const waMauvais = (v: string) => {
    const t = v.trim();
    if (!t) return false;
    if (/[^\d\s+()\-.]/.test(t)) return true;
    return t.startsWith('+') ? chiffres(t) < 10 : chiffres(t) < 8;
  };
  const mailMauvais = (v: string) => {
    const t = v.trim();
    return t ? !/^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/.test(t) : false;
  };
  const malForme = (f: Field) =>
    f === 'whatsapp' ? waMauvais(form.whatsapp) : f === 'email' ? mailMauvais(form.email) : false;

  const ready =
    missing.length === 0 &&
    !waMauvais(form.whatsapp) &&
    !mailMauvais(form.email) &&
    items.length > 0 &&
    cgv;

  const details = useMemo<OrderDetails>(() => ({
    ref,
    name: form.name.trim(),
    phone: form.phone.trim(),
    whatsapp: form.whatsapp.trim(),
    email: form.email.trim(),
    city: form.city.trim(),
    address: form.address.trim(),
    note: form.note.trim(),
    lines: items.map((i) => ({
      /* the cart key is the product id plus the chosen options, and the
         photo is kept too, so an order can be matched to the exact piece */
      id: i.key,
      image: i.image,
      name: tl(lang, { fr: i.nameFr, ar: i.nameAr }),
      options: i.options,
      qty: i.qty,
      unitPrice: i.unitPrice,
    })),
    total,
    lang,
  }), [ref, form, items, total, lang]);

  /* An empty basket on this route means someone arrived by link or came back
     after ordering - there is nothing to check out, so send them to the
     catalogue rather than show an empty form. */
  useEffect(() => {
    if (!done && items.length === 0) navigate('/perruques-long', { replace: true });
  }, [done, items.length, navigate]);

  /* Pressing confirm starts an animation on the button, so the order is
     sent while it plays and the page only changes once both have finished -
     otherwise the confirmation would cut the button off mid-drive. */
  const canStart = () => {
    setTouched({ name: true, phone: true, whatsapp: true, email: true, city: true, address: true });
    setCgvTouched(true);
    return ready;
  };

  const sendOrder = async () => {
    const snapshot = details;
    const r = await sendOrderEmail(snapshot);
    /* recorded as well as mailed, so the shop has a list it can search */
    void saveOrder(snapshot, r.ok);
    setPlaced(snapshot);
  };

  const showConfirmation = () => {
    setDone(true);
    clear();
    window.scrollTo(0, 0);
  };

  const waLink = (o: OrderDetails) =>
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
      tl(lang, { fr: 'Bonjour Toujours Belle ! Voici ma commande :', ar: 'مرحباً Toujours Belle! هذا طلبي:' }) +
        '\n\n' + orderText(o),
    )}`;

  const card: React.CSSProperties = {
    backgroundColor: 'var(--tb-surface, rgba(255,255,255,0.72))',
    border: '1px solid var(--tb-border)',
    borderRadius: '18px',
    padding: '26px',
  };

  const input: React.CSSProperties = {
    width: '100%',
    padding: '13px 14px',
    borderRadius: '10px',
    border: '1px solid var(--tb-border)',
    backgroundColor: 'var(--tb-bg)',
    color: 'var(--tb-text)',
    fontFamily: "'Inter', sans-serif",
    fontSize: '15px',
    outline: 'none',
    textAlign: isRTL ? 'right' : 'left',
  };

  /* ---------------------------------------------------------- confirmation */
  if (done && placed) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-5 py-24"
        style={{ backgroundColor: 'var(--tb-bg)', direction: isRTL ? 'rtl' : 'ltr' }}
      >
        <div className="w-full max-w-xl text-center">
          <div className="flex justify-center"><Parcel /></div>

          <p
            className="mt-6"
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 500,
              letterSpacing: '0.18em', textTransform: 'uppercase', color: '#d4a5a5',
            }}
          >
            {tl(lang, { fr: 'Commande enregistrée', ar: 'تم تسجيل الطلب' })}
          </p>

          <h1
            className="mt-3"
            style={{
              fontFamily: "'Playfair Display', serif", fontWeight: 400,
              fontSize: 'clamp(2rem, 5vw, 2.9rem)', lineHeight: 1.15, color: 'var(--tb-text)',
            }}
          >
            {tl(lang, { fr: 'Merci, ' + placed.name.split(' ')[0] + ' !', ar: 'شكراً لكِ، ' + placed.name.split(' ')[0] + '!' })}
          </h1>

          <p
            className="mt-5 mx-auto"
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: '16px', lineHeight: 1.7,
              color: 'var(--tb-text-secondary)', maxWidth: '440px',
            }}
          >
            {tl(lang, {
              fr: 'Un membre de notre équipe vous contactera pour confirmer la réservation et finaliser le paiement.',
              ar: 'سيتواصل معكِ أحد موظفينا لتأكيد الحجز وإتمام الدفع.',
              en: 'A member of our team will contact you to confirm the reservation and complete the payment.',
              es: 'Un miembro de nuestro equipo la contactará para confirmar la reserva y completar el pago.',
              it: 'Un membro del nostro team la contatterà per confermare la prenotazione e completare il pagamento.',
              de: 'Ein Mitglied unseres Teams meldet sich bei Ihnen, um die Reservierung zu bestätigen und die Zahlung abzuschließen.',
              tr: 'Ekibimizden biri rezervasyonu onaylamak ve ödemeyi tamamlamak için sizinle iletişime geçecek.',
              ru: 'С вами свяжется наш сотрудник, чтобы подтвердить бронь и завершить оплату.',
            })}
          </p>

          {/* Le numero d'abord, avant le detail. C'est la seule chose de
              cette page qu'elle aura besoin de redire, au telephone ou sur
              WhatsApp ; dir=ltr pour qu'en arabe il ne se retourne pas. */}
          <div
            className="mt-8 mx-auto inline-flex items-center gap-3"
            style={{
              padding: '12px 22px', borderRadius: '12px',
              backgroundColor: 'var(--tb-surface, rgba(255,255,255,0.72))',
              border: '1px solid var(--tb-border)',
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 500,
                letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--tb-text-muted)',
              }}
            >
              {tl(lang, {
                fr: 'Numéro de commande', ar: 'رقم الطلب', en: 'Order number',
                es: 'Número de pedido', it: 'Numero d\u2019ordine', de: 'Bestellnummer',
                tr: 'Sipariş numarası', ru: 'Номер заказа',
              })}
            </span>
            <span
              dir="ltr"
              style={{
                fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '16px',
                letterSpacing: '0.04em', color: 'var(--tb-accent-text)',
              }}
            >
              {placed.ref}
            </span>
          </div>

          <div className="mt-8 text-start" style={{ ...card, textAlign: isRTL ? 'right' : 'left' }}>
            <p
              style={{
                fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 500,
                letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--tb-text-muted)',
                marginBottom: '14px',
              }}
            >
              {tl(lang, { fr: 'Récapitulatif', ar: 'ملخص الطلب' })}
            </p>
            {placed.lines.map((l, i) => (
              <div key={i} className="flex justify-between gap-4 py-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text)' }}>
                  {l.name} <span style={{ color: 'var(--tb-text-muted)' }}>×{l.qty}</span>
                </span>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', whiteSpace: 'nowrap' }}>
                  {money(l.unitPrice * l.qty)}
                </span>
              </div>
            ))}
            <div
              className="flex justify-between pt-3 mt-2"
              style={{ borderTop: '1px solid var(--tb-border)', flexDirection: isRTL ? 'row-reverse' : 'row' }}
            >
              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '15px', color: 'var(--tb-text)' }}>
                {tl(lang, { fr: 'Total', ar: 'المجموع' })}
              </span>
              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '15px', color: 'var(--tb-accent-text)' }}>
                {money(placed.total)}
              </span>
            </div>
            <p
              className="mt-4"
              style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', lineHeight: 1.6, color: 'var(--tb-text-muted)' }}
            >
              {placed.name} · {placed.phone}<br />
              {placed.city} — {placed.address}
            </p>
          </div>

          {/* What happens next, so the wait after "we will call you" has a
              shape to it. Nothing here is a tracking promise: the shop calls
              and ships by hand. */}
          <div className="mt-10 text-start" style={{ textAlign: isRTL ? 'right' : 'left' }}>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif", fontWeight: 400,
                fontSize: 'clamp(1.3rem, 3vw, 1.7rem)', color: 'var(--tb-text)',
                marginBottom: '16px',
              }}
            >
              {tl(lang, {
                fr: 'La suite', ar: '\u0627\u0644\u062e\u0637\u0648\u0627\u062a \u0627\u0644\u0642\u0627\u062f\u0645\u0629',
                en: 'What happens next', es: 'Lo que sigue', it: 'I prossimi passi',
                de: 'Wie es weitergeht', tr: 'S\u0131radaki ad\u0131mlar', ru: '\u0427\u0442\u043e \u0434\u0430\u043b\u044c\u0448\u0435',
              })}
            </h2>

            <div className="flex flex-col gap-3">
              {[
                {
                  done: true,
                  Icon: Check,
                  title: tl(lang, {
                    fr: 'Commande re\u00e7ue', ar: '\u062a\u0645 \u0627\u0633\u062a\u0644\u0627\u0645 \u0627\u0644\u0637\u0644\u0628',
                    en: 'Order received', es: 'Pedido recibido', it: 'Ordine ricevuto',
                    de: 'Bestellung eingegangen', tr: 'Sipari\u015f al\u0131nd\u0131', ru: '\u0417\u0430\u043a\u0430\u0437 \u043f\u043e\u043b\u0443\u0447\u0435\u043d',
                  }),
                  desc: tl(lang, {
                    fr: 'Nous avons bien re\u00e7u votre commande.',
                    ar: '\u0648\u0635\u0644\u0646\u0627 \u0637\u0644\u0628\u0643\u0650 \u0628\u0646\u062c\u0627\u062d.',
                    en: 'We have received your order.',
                    es: 'Hemos recibido su pedido.',
                    it: 'Abbiamo ricevuto il suo ordine.',
                    de: 'Wir haben Ihre Bestellung erhalten.',
                    tr: 'Sipari\u015finizi ald\u0131k.',
                    ru: '\u041c\u044b \u043f\u043e\u043b\u0443\u0447\u0438\u043b\u0438 \u0432\u0430\u0448 \u0437\u0430\u043a\u0430\u0437.',
                  }),
                },
                {
                  done: false,
                  Icon: Package,
                  title: tl(lang, {
                    fr: 'Pr\u00e9paration du colis', ar: '\u062a\u062c\u0647\u064a\u0632 \u0627\u0644\u0637\u0631\u062f',
                    en: 'Preparing your parcel', es: 'Preparaci\u00f3n del paquete', it: 'Preparazione del pacco',
                    de: 'Paket wird vorbereitet', tr: 'Paket haz\u0131rlan\u0131yor', ru: '\u0421\u0431\u043e\u0440\u043a\u0430 \u043f\u043e\u0441\u044b\u043b\u043a\u0438',
                  }),
                  desc: tl(lang, {
                    fr: 'Notre \u00e9quipe pr\u00e9pare l\u2019exp\u00e9dition.',
                    ar: '\u0641\u0631\u064a\u0642\u0646\u0627 \u064a\u062c\u0647\u0651\u0632 \u0627\u0644\u0634\u062d\u0646\u0629.',
                    en: 'Our team is getting it ready to ship.',
                    es: 'Nuestro equipo prepara el env\u00edo.',
                    it: 'Il nostro team prepara la spedizione.',
                    de: 'Unser Team bereitet den Versand vor.',
                    tr: 'Ekibimiz g\u00f6nderimi haz\u0131rl\u0131yor.',
                    ru: '\u041d\u0430\u0448\u0430 \u043a\u043e\u043c\u0430\u043d\u0434\u0430 \u0433\u043e\u0442\u043e\u0432\u0438\u0442 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0443.',
                  }),
                },
                {
                  done: false,
                  Icon: Truck,
                  title: tl(lang, {
                    fr: 'En route', ar: '\u0641\u064a \u0627\u0644\u0637\u0631\u064a\u0642',
                    en: 'On its way', es: 'En camino', it: 'In viaggio',
                    de: 'Unterwegs', tr: 'Yolda', ru: '\u0412 \u043f\u0443\u0442\u0438',
                  }),
                  desc: tl(lang, {
                    fr: 'Nous vous pr\u00e9venons d\u00e8s que le colis part. Livr\u00e9e en 5-10 jrs.',
                    ar: '\u0646\u062e\u0628\u0631\u0643\u0650 \u0641\u0648\u0631 \u0634\u062d\u0646 \u0627\u0644\u0637\u0631\u062f. \u0627\u0644\u062a\u0648\u0635\u064a\u0644 \u062e\u0644\u0627\u0644 5-10 \u0623\u064a\u0627\u0645.',
                    en: 'We let you know as soon as it ships. Delivered in 5-10 days.',
                    es: 'Le avisamos en cuanto salga. Entrega en 5-10 d\u00edas.',
                    it: 'La avvisiamo appena parte. Consegna in 5-10 giorni.',
                    de: 'Wir melden uns, sobald es verschickt ist. Lieferung in 5-10 Tagen.',
                    tr: 'Kargoya verilir verilmez haber veriyoruz. 5-10 g\u00fcnde teslim.',
                    ru: '\u0421\u043e\u043e\u0431\u0449\u0438\u043c, \u043a\u0430\u043a \u0442\u043e\u043b\u044c\u043a\u043e \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u043c. \u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430 5-10 \u0434\u043d\u0435\u0439.',
                  }),
                },
              ].map((step, i) => (
                <div
                  key={i}
                  style={{ ...card, padding: '18px 20px', opacity: step.done ? 1 : 0.82 }}
                >
                  <div className="flex items-center gap-3" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    <span
                      className="flex items-center justify-center shrink-0"
                      style={{
                        width: '34px', height: '34px', borderRadius: '50%',
                        backgroundColor: step.done ? 'var(--tb-text)' : 'var(--tb-card)',
                        color: step.done ? 'var(--tb-bg)' : 'var(--tb-accent-text)',
                        border: step.done ? 'none' : '1px solid var(--tb-border)',
                      }}
                    >
                      <step.Icon size={16} strokeWidth={2} />
                    </span>
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 500,
                        letterSpacing: '0.14em', textTransform: 'uppercase',
                        color: 'var(--tb-text-muted)',
                      }}
                    >
                      {tl(lang, {
                        fr: '\u00c9tape', ar: '\u0627\u0644\u062e\u0637\u0648\u0629', en: 'Step', es: 'Paso',
                        it: 'Passo', de: 'Schritt', tr: 'Ad\u0131m', ru: '\u0428\u0430\u0433',
                      })}{' '}{i + 1}
                    </span>
                  </div>
                  <p
                    className="mt-3"
                    style={{
                      fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '15px',
                      color: 'var(--tb-text)',
                    }}
                  >
                    {step.title}
                  </p>
                  <p
                    className="mt-1"
                    style={{
                      fontFamily: "'Inter', sans-serif", fontSize: '13px', lineHeight: 1.6,
                      color: 'var(--tb-text-muted)',
                    }}
                  >
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Le bouton ne depend plus du sort de l'e-mail. Un e-mail peut
              etre accepte par le relais et finir dans les indesirables : la
              boutique ne le saurait pas, et la cliente croirait sa commande
              partie. WhatsApp arrive, lui, et porte le meme numero - c'est
              donc le chemin principal, propose a toutes. */}
          <div className="mt-10">
            <p
              style={{
                fontFamily: "'Inter', sans-serif", fontSize: '14px', lineHeight: 1.7,
                color: 'var(--tb-text-secondary)', marginBottom: '14px',
              }}
            >
              <strong style={{ color: 'var(--tb-text)', fontWeight: 600 }}>
                {tl(lang, {
                  fr: 'Prochaine étape :', ar: 'الخطوة التالية:', en: 'Next step:',
                  es: 'Siguiente paso:', it: 'Prossimo passo:', de: 'N\u00e4chster Schritt:',
                  tr: 'Sonraki ad\u0131m:', ru: '\u0421\u043b\u0435\u0434\u0443\u044e\u0449\u0438\u0439 \u0448\u0430\u0433:',
                })}
              </strong>{' '}
              {tl(lang, {
                fr: 'confirmez votre commande avec notre équipe sur WhatsApp.',
                ar: 'أكّدي طلبك مع فريقنا عبر واتساب.',
                en: 'confirm your order with our team on WhatsApp.',
                es: 'confirme su pedido con nuestro equipo por WhatsApp.',
                it: 'confermi il suo ordine con il nostro team su WhatsApp.',
                de: 'best\u00e4tigen Sie Ihre Bestellung bei unserem Team auf WhatsApp.',
                tr: 'sipari\u015finizi ekibimizle WhatsApp \u00fczerinden onaylay\u0131n.',
                ru: '\u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0437\u0430\u043a\u0430\u0437 \u0441 \u043d\u0430\u0448\u0435\u0439 \u043a\u043e\u043c\u0430\u043d\u0434\u043e\u0439 \u0432 WhatsApp.',
              })}
            </p>

            <a
              href={waLink(placed)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full"
              style={{
                padding: '17px 26px', borderRadius: '12px', backgroundColor: '#1d8a3f',
                color: '#ffffff', fontFamily: "'Inter', sans-serif", fontWeight: 600,
                fontSize: '15px', textDecoration: 'none', minHeight: '56px',
                transition: 'background-color 200ms ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#166c31'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#1d8a3f'; }}
            >
              <MessageCircle size={20} strokeWidth={2} aria-hidden="true" />
              {tl(lang, {
                fr: 'Confirmer ma commande sur WhatsApp',
                ar: 'أكّدي طلبك عبر واتساب',
                en: 'Confirm your order on WhatsApp',
                es: 'Confirmar mi pedido por WhatsApp',
                it: 'Conferma il mio ordine su WhatsApp',
                de: 'Bestellung auf WhatsApp best\u00e4tigen',
                tr: 'Sipari\u015fimi WhatsApp\u2019ta onayla',
                ru: '\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044c \u0437\u0430\u043a\u0430\u0437 \u0432 WhatsApp',
              })}
            </a>
          </div>

          {/* Dit une fois, clairement, plutot que decouvert a la porte. Le
              colis part une fois regle : c'est la regle de la boutique, et
              la cliente a le droit de la connaitre avant d'attendre. */}
          <div
            className="mt-5 text-start flex gap-3"
            style={{
              padding: '16px 18px', borderRadius: '12px',
              backgroundColor: 'color-mix(in srgb, var(--tb-danger) 8%, transparent)',
              border: '1px solid color-mix(in srgb, var(--tb-danger) 35%, transparent)',
              textAlign: isRTL ? 'right' : 'left',
              flexDirection: isRTL ? 'row-reverse' : 'row',
            }}
          >
            <Info size={20} strokeWidth={2} aria-hidden="true" style={{ color: 'var(--tb-danger)', flexShrink: 0, marginTop: '1px' }} />
            <p
              style={{
                fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 500,
                lineHeight: 1.65, color: 'var(--tb-danger)', margin: 0,
              }}
            >
              {tl(lang, {
                fr: 'Pas de paiement \u00e0 la livraison. Le r\u00e8glement se fait avant l\u2019envoi du colis.',
                ar: '\u0644\u0627 \u064a\u0648\u062c\u062f \u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645. \u064a\u062a\u0645 \u0627\u0644\u062f\u0641\u0639 \u0642\u0628\u0644 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0637\u0631\u062f.',
                en: 'No cash on delivery. Payment is made before the parcel is sent.',
                es: 'No hay pago contra reembolso. El pago se realiza antes del env\u00edo del paquete.',
                it: 'Nessun pagamento alla consegna. Il pagamento avviene prima della spedizione del pacco.',
                de: 'Keine Zahlung bei Lieferung. Die Bezahlung erfolgt vor dem Versand des Pakets.',
                tr: 'Kap\u0131da \u00f6deme yoktur. \u00d6deme, kargo g\u00f6nderilmeden \u00f6nce yap\u0131l\u0131r.',
                ru: '\u041e\u043f\u043b\u0430\u0442\u044b \u043f\u0440\u0438 \u043f\u043e\u043b\u0443\u0447\u0435\u043d\u0438\u0438 \u043d\u0435\u0442. \u041e\u043f\u043b\u0430\u0442\u0430 \u043f\u0440\u043e\u0438\u0437\u0432\u043e\u0434\u0438\u0442\u0441\u044f \u0434\u043e \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0438 \u043f\u043e\u0441\u044b\u043b\u043a\u0438.',
              })}
            </p>
          </div>

          <button
            onClick={() => navigate('/')}
            className="mt-8"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontFamily: "'Inter', sans-serif", fontSize: '13px',
              color: 'var(--tb-text-muted)', textDecoration: 'underline',
            }}
          >
            {tl(lang, { fr: 'Retour à la boutique', ar: 'العودة إلى المتجر' })}
          </button>
        </div>
      </main>
    );
  }

  /* ------------------------------------------------------------------ form */
  return (
    <main
      className="min-h-screen px-5 py-24"
      style={{ backgroundColor: 'var(--tb-bg)', direction: isRTL ? 'rtl' : 'ltr' }}
    >
      <div className="mx-auto" style={{ maxWidth: '980px' }}>
        <p
          style={{
            fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 500,
            letterSpacing: '0.18em', textTransform: 'uppercase', color: '#d4a5a5',
          }}
        >
          {tl(lang, { fr: 'Étape 1 sur 2', ar: 'الخطوة 1 من 2' })}
        </p>
        <h1
          className="mt-2"
          style={{
            fontFamily: "'Playfair Display', serif", fontWeight: 400,
            fontSize: 'clamp(2rem, 5vw, 3rem)', color: 'var(--tb-text)',
          }}
        >
          {tl(lang, { fr: 'Livraison & contact', ar: 'التوصيل والتواصل' })}
        </h1>
        <p
          className="mt-3"
          style={{
            fontFamily: "'Inter', sans-serif", fontSize: '15px', lineHeight: 1.6,
            color: 'var(--tb-text-secondary)', maxWidth: '520px',
          }}
        >
          {tl(lang, {
            fr: 'Rien n’est débité ici. Nous vous appelons pour confirmer la réservation et convenir du paiement.',
            ar: 'لا يُخصم أي مبلغ هنا. نتصل بكِ لتأكيد الحجز والاتفاق على الدفع.',
          })}
        </p>

        <div className="grid gap-6 mt-10 grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* the fields */}
          <div style={card}>
            {(['name', 'phone', 'whatsapp', 'email', 'city', 'address', 'note'] as Field[]).map((f) => {
              const Icon = ICON[f];
              const vide = touched[f] && required.includes(f) && !form[f].trim();
              const tordu = touched[f] && malForme(f);
              const bad = vide || tordu;
              return (
                <div key={f} className="mb-5">
                  <label
                    htmlFor={'f-' + f}
                    className="flex items-center gap-2 mb-2"
                    style={{
                      fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 500,
                      letterSpacing: '0.12em', textTransform: 'uppercase',
                      color: 'var(--tb-text-muted)', flexDirection: isRTL ? 'row-reverse' : 'row',
                      justifyContent: isRTL ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <Icon size={13} color="#d4a5a5" />
                    {tl(lang, LABELS[f])}
                  </label>
                  {f === 'note' || f === 'address' ? (
                    <textarea
                      id={'f-' + f}
                      rows={f === 'note' ? 3 : 2}
                      value={form[f]}
                      onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                      onBlur={() => setTouched({ ...touched, [f]: true })}
                      placeholder={tl(lang, PLACEHOLDER[f])}
                      style={{ ...input, resize: 'vertical', borderColor: bad ? '#c06a6a' : 'var(--tb-border)' }}
                    />
                  ) : (
                    <input
                      id={'f-' + f}
                      type={f === 'phone' || f === 'whatsapp' ? 'tel' : f === 'email' ? 'email' : 'text'}
                      inputMode={f === 'phone' || f === 'whatsapp' ? 'tel' : f === 'email' ? 'email' : undefined}
                      autoComplete={
                        f === 'phone' ? 'tel'
                          : f === 'whatsapp' ? 'tel'
                          : f === 'email' ? 'email'
                          : f === 'name' ? 'name'
                          : f === 'city' ? 'address-level2'
                          : undefined
                      }
                      value={form[f]}
                      onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                      onBlur={() => setTouched({ ...touched, [f]: true })}
                      placeholder={tl(lang, PLACEHOLDER[f])}
                      style={{ ...input, borderColor: bad ? '#c06a6a' : 'var(--tb-border)' }}
                    />
                  )}
                  {f === 'whatsapp' && !bad && (
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)', marginTop: '6px', lineHeight: 1.5 }}>
                      {tl(lang, {
                        fr: 'Hors de Tunisie, c’est par là que nous vous joignons : indiquez l’indicatif du pays.',
                        ar: 'خارج تونس، نتواصل معكِ عبره : اكتبي مفتاح الدولة.',
                      })}
                    </p>
                  )}
                  {bad && (
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: '#c06a6a', marginTop: '6px', lineHeight: 1.5 }}>
                      {vide
                        ? tl(lang, { fr: 'Ce champ est nécessaire pour la livraison.', ar: 'هذا الحقل ضروري للتوصيل.' })
                        : f === 'email'
                          ? tl(lang, { fr: 'Cette adresse ne ressemble pas à un e-mail.', ar: 'هذا العنوان لا يشبه بريداً إلكترونياً.' })
                          : tl(lang, { fr: 'Ce numéro WhatsApp semble incomplet — avec l’indicatif du pays, par exemple +216.', ar: 'رقم الواتساب يبدو ناقصاً — مع مفتاح الدولة، مثلاً +216.' })}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* what is being ordered */}
          <div>
            <div style={card}>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 500,
                  letterSpacing: '0.14em', textTransform: 'uppercase',
                  color: 'var(--tb-text-muted)', marginBottom: '16px',
                }}
              >
                {tl(lang, { fr: 'Votre commande', ar: 'طلبكِ' })}
              </p>
              {items.map((i) => (
                <div key={i.key} className="flex gap-3 mb-4" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                  {i.image && (
                    <img
                      src={i.image}
                      alt=""
                      style={{ width: '54px', height: '66px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                      loading="lazy"
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text)' }}>
                      {tl(lang, { fr: i.nameFr, ar: i.nameAr })}
                    </p>
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)', lineHeight: 1.5 }}>
                      {i.options.filter(Boolean).join(' · ')}
                    </p>
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-accent-text)', marginTop: '3px' }}>
                      ×{i.qty} — {money(i.unitPrice * i.qty)}
                    </p>
                  </div>
                </div>
              ))}
              <div
                className="flex justify-between pt-3"
                style={{ borderTop: '1px solid var(--tb-border)', flexDirection: isRTL ? 'row-reverse' : 'row' }}
              >
                <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '16px', color: 'var(--tb-text)' }}>
                  {tl(lang, { fr: 'Total', ar: 'المجموع' })}
                </span>
                <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '16px', color: 'var(--tb-accent-text)' }}>
                  {money(total)}
                </span>
              </div>
            </div>

            {/* Acceptance sits directly above the button it gates, so the
                sentence is read before the tap rather than after it. */}
            <label
              className="flex items-start gap-3 mt-5 cursor-pointer"
              style={{ flexDirection: isRTL ? 'row-reverse' : 'row', textAlign: isRTL ? 'right' : 'left' }}
            >
              <input
                type="checkbox"
                checked={cgv}
                onChange={(e) => { setCgv(e.target.checked); setCgvTouched(true); }}
                className="cursor-pointer"
                style={{
                  width: '18px',
                  height: '18px',
                  marginTop: '2px',
                  flexShrink: 0,
                  accentColor: '#d4a5a5',
                  cursor: 'pointer',
                }}
              />
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '13px',
                  lineHeight: 1.6,
                  color: 'var(--tb-text-secondary)',
                }}
              >
                {tl(lang, { fr: 'J’ai lu et j’accepte les ', ar: 'قرأتُ وأوافق على ' })}
                <a
                  href="#/conditions"
                  onClick={(e) => { e.stopPropagation(); e.preventDefault(); navigate('/conditions'); }}
                  style={{ color: 'var(--tb-accent-text)', textDecoration: 'underline', textUnderlineOffset: '2px' }}
                >
                  {tl(lang, { fr: 'Conditions Générales de Vente', ar: 'الشروط العامة للبيع' })}
                </a>
                {tl(lang, { fr: ' de Toujours Belle.', ar: ' الخاصة بـ Toujours Belle.' })}
              </span>
            </label>

            {cgvTouched && !cgv && (
              <p
                className="mt-2"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '12px',
                  color: '#e2a0a0',
                  textAlign: isRTL ? 'right' : 'left',
                }}
              >
                {tl(lang, {
                  fr: 'Merci d’accepter les Conditions Générales de Vente pour continuer.',
                  ar: 'يرجى الموافقة على الشروط العامة للبيع للمتابعة.',
                })}
              </p>
            )}

            <div className="mt-4">
              <CompleteOrderButton
                label={tl(lang, { fr: 'Confirmer la commande', ar: 'تأكيد الطلب' })}
                busyLabel={tl(lang, { fr: 'Envoi de la commande', ar: 'جارٍ إرسال الطلب' })}
                doneLabel={tl(lang, { fr: 'Commande envoyée', ar: 'تم إرسال الطلب' })}
                canStart={canStart}
                onWork={sendOrder}
                onFinished={showConfirmation}
              />
            </div>
            <p
              className="text-center mt-3"
              style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}
            >
              {emailConfigured()
                ? tl(lang, { fr: 'Aucun paiement en ligne à cette étape.', ar: 'لا يوجد دفع إلكتروني في هذه الخطوة.' })
                : tl(lang, {
                    fr: 'Aucun paiement en ligne à cette étape. Vous pourrez envoyer les détails sur WhatsApp juste après.',
                    ar: 'لا يوجد دفع إلكتروني في هذه الخطوة. ستتمكنين من إرسال التفاصيل عبر واتساب بعدها مباشرة.',
                  })}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
