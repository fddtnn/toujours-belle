import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';
import { WHATSAPP } from './SocialLinks';
import { X, Trash2, Minus, Plus } from 'lucide-react';

interface CartDrawerProps {
  onLoginClick?: () => void;
}

export default function CartDrawer({ onLoginClick }: CartDrawerProps) {
  const { lang, isRTL } = useLanguage();
  const { price: money } = useCurrency();
  const { items, total, remove, setQty, isOpen, close } = useCart();

  /* There is no card payment yet, so "order" means handing the shop a
     complete, readable basket on WhatsApp - the channel it already sells
     on - instead of a button that does nothing. Prices go out in dinars:
     that is what the shop charges in, whatever the visitor is viewing. */
  const orderLink = () => {
    const lines = items.map((i, n) => {
      const name = tl(lang, { fr: i.nameFr, ar: i.nameAr });
      const opts = i.options.filter(Boolean).join(' · ');
      return `${n + 1}. ${name}\n   ${opts}\n   x${i.qty} — ${i.unitPrice * i.qty} TND`;
    });
    const msg = [
      tl(lang, {
        fr: 'Bonjour Toujours Belle ! Je souhaite commander :',
        ar: 'مرحباً Toujours Belle! أرغب في طلب:',
        tr: 'Merhaba Toujours Belle! Sipariş vermek istiyorum:',
        ru: 'Здравствуйте, Toujours Belle! Хочу заказать:',
        de: 'Hallo Toujours Belle! Ich möchte bestellen:',
        en: 'Hello Toujours Belle! I would like to order:',
        es: '¡Hola Toujours Belle! Quisiera pedir:',
        it: 'Ciao Toujours Belle! Vorrei ordinare:',
      }),
      '',
      ...lines,
      '',
      `${tl(lang, { fr: 'Total', ar: 'المجموع' })} : ${total} TND`,
    ].join('\n');
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[200] bg-black/20 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={close}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 ${isRTL ? 'left-0' : 'right-0'} h-full w-full max-w-md tb-glass-panel shadow-xl z-[201] transition-transform duration-300 ${
          isOpen
            ? 'translate-x-0'
            : isRTL
              ? '-translate-x-full'
              : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div
            className="flex items-center justify-between p-6"
            style={{ borderBottom: '1px solid var(--tb-border)' }}
          >
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 400,
                fontSize: '1.5rem',
                color: 'var(--tb-text)',
              }}
            >
              {tl(lang, { fr: 'Votre Panier', ar: 'سلتكِ' })}
            </h2>
            <button
              onClick={close}
              className="p-2 hover:bg-[var(--tb-border)] rounded-full transition-colors"
              style={{ cursor: 'pointer' }}
              aria-label={tl(lang, { fr: 'Fermer', ar: 'إغلاق' })}
            >
              <X size={20} />
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-6">
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '20px',
                    color: 'var(--tb-text)',
                    marginBottom: '24px',
                  }}
                >
                  {tl(lang, { fr: 'Votre panier est vide', ar: 'سلتكِ فارغة' })}
                </p>
                <button
                  onClick={close}
                  className="w-full transition-all duration-200 hover:opacity-90"
                  style={{
                    padding: '16px 24px',
                    backgroundColor: '#3a3a3a',
                    color: '#ffffff',
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '14px',
                    fontWeight: 400,
                    border: 'none',
                    cursor: 'pointer',
                    letterSpacing: '0.02em',
                  }}
                >
                  {tl(lang, { fr: 'Continuer les achats', ar: 'مواصلة التسوق' })}
                </button>
                <div className="mt-8">
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: 'var(--tb-text)', marginBottom: '4px' }}>
                    {tl(lang, { fr: 'Vous avez un compte ?', ar: 'لديكِ حساب؟' })}
                  </p>
                  <button
                    onClick={() => { close(); onLoginClick?.(); }}
                    className="hover:text-[#d4a5a5] transition-colors duration-200"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '15px',
                      color: 'var(--tb-text)',
                      textDecoration: 'underline',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {tl(lang, { fr: 'Connectez-vous', ar: 'سجلي الدخول' })}
                  </button>
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: 'var(--tb-text)' }}>
                    {' '}
                    {tl(lang, { fr: 'pour payer plus vite.', ar: 'للدفع بشكل أسرع.' })}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => {
                  const name = tl(lang, { fr: item.nameFr, ar: item.nameAr });
                  return (
                    <div
                      key={item.key}
                      className="flex items-center gap-4 p-4 rounded-lg"
                      style={{ backgroundColor: 'var(--tb-bg)' }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={name}
                          className="w-16 h-16 rounded-lg flex-shrink-0 object-cover object-top"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="w-16 h-16 rounded-lg flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #d4a5a5 0%, var(--tb-border) 100%)' }}
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 500,
                            fontSize: '14px',
                            color: 'var(--tb-text)',
                          }}
                        >
                          {name}
                        </p>
                        {item.options.filter(Boolean).length > 0 && (
                          <p
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: '12px',
                              color: 'var(--tb-text-muted)',
                            }}
                          >
                            {item.options.filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <div
                          className="flex items-center gap-3 mt-2"
                          style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
                        >
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setQty(item.key, item.qty - 1)}
                              className="w-7 h-7 flex items-center justify-center border rounded"
                              style={{ borderColor: 'var(--tb-border)', color: 'var(--tb-text)', cursor: 'pointer' }}
                              aria-label={tl(lang, { fr: 'Moins', ar: 'أقل' })}
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-7 text-center text-sm" style={{ color: 'var(--tb-text)' }}>{item.qty}</span>
                            <button
                              onClick={() => setQty(item.key, item.qty + 1)}
                              className="w-7 h-7 flex items-center justify-center border rounded"
                              style={{ borderColor: 'var(--tb-border)', color: 'var(--tb-text)', cursor: 'pointer' }}
                              aria-label={tl(lang, { fr: 'Plus', ar: 'أكثر' })}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontWeight: 500,
                              fontSize: '14px',
                              color: 'var(--tb-accent-text)',
                            }}
                          >
                            {money(item.unitPrice * item.qty)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => remove(item.key)}
                        className="p-2 hover:text-red-500 transition-colors"
                        style={{ color: 'var(--tb-text-muted)', cursor: 'pointer' }}
                        aria-label={tl(lang, { fr: 'Retirer', ar: 'إزالة' })}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div
              className="p-6"
              style={{ borderTop: '1px solid var(--tb-border)' }}
            >
              <div
                className="flex justify-between mb-4"
                style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
              >
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '16px',
                    color: 'var(--tb-text)',
                  }}
                >
                  {tl(lang, { fr: 'Total', ar: 'المجموع' })}
                </span>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '16px',
                    color: 'var(--tb-accent-text)',
                  }}
                >
                  {money(total)}
                </span>
              </div>
              <a
                href={orderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center transition-all duration-300"
                style={{
                  width: '100%',
                  padding: '16px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--tb-text)',
                  color: 'var(--tb-bg)',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                  fontSize: '14px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  textDecoration: 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#d4a5a5'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--tb-text)'; }}
              >
                {tl(lang, {
                  fr: 'Commander sur WhatsApp',
                  ar: 'اطلبي عبر واتساب',
                  tr: "WhatsApp'tan sipariş ver",
                  ru: 'Заказать в WhatsApp',
                  de: 'Per WhatsApp bestellen',
                  en: 'Order on WhatsApp',
                  es: 'Pedir por WhatsApp',
                  it: 'Ordina su WhatsApp',
                })}
              </a>
              <p
                className="text-center mt-3"
                style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}
              >
                {tl(lang, {
                  fr: 'Votre panier est repris dans le message : il ne reste qu’à l’envoyer.',
                  ar: 'سلتكِ مكتوبة في الرسالة — ما عليكِ إلا إرسالها.',
                  tr: 'Sepetiniz mesaja yazıldı — sadece göndermeniz yeterli.',
                  ru: 'Ваша корзина уже в сообщении — осталось только отправить.',
                  de: 'Ihr Warenkorb steht in der Nachricht — nur noch senden.',
                  en: 'Your basket is written into the message — just press send.',
                  es: 'Su cesta ya está en el mensaje: solo tiene que enviarlo.',
                  it: 'Il carrello è già nel messaggio: basta inviarlo.',
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
