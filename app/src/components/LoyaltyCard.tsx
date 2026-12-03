import { useLanguage, tl } from '../context/LanguageContext';
import { useAccount } from '../context/AccountContext';
import { POINTS_PER_TND, type TierKey } from '../lib/loyalty';
import { Crown, Sparkles, LogOut, ShieldCheck } from 'lucide-react';

/* The customer's own standing in the programme, shown on the Rewards page.

   Until now that page described a programme that did not exist anywhere: no
   balance, no tier, nothing to sign in to. This is the part that is actually
   hers. */

const TIER_NAME: Record<TierKey, { fr: string; ar: string; ru: string }> = {
  membre: { fr: 'Membre', ar: 'عضوة', ru: 'Участница' },
  insider: { fr: 'Insider', ar: 'إنسايدر', ru: 'Insider' },
  icone: { fr: 'Icône', ar: 'أيقونة', ru: 'Икона' },
  cercle: { fr: 'Cercle Privé', ar: 'الدائرة الخاصة', ru: 'Частный круг' },
};

export default function LoyaltyCard() {
  const { lang, isRTL } = useLanguage();
  const {
    mode, name, email, points, pointsTnd, spendTnd,
    tier, nextTier, progress, toNextTnd, signOut, openLogin,
  } = useAccount();

  if (mode === 'none') return null;

  const tierLabel = tl(lang, TIER_NAME[tier.key]);
  const nextLabel = nextTier ? tl(lang, TIER_NAME[nextTier.key]) : '';

  const t = {
    hello: tl(lang, { fr: 'Bonjour', ar: 'أهلاً', tr: 'Merhaba', ru: 'Здравствуйте', de: 'Hallo', en: 'Hello', es: 'Hola', it: 'Ciao' }),
    yourAccount: tl(lang, { fr: 'Votre compte', ar: 'حسابكِ', tr: 'Hesabınız', ru: 'Ваш аккаунт', de: 'Ihr Konto', en: 'Your account', es: 'Tu cuenta', it: 'Il tuo account' }),
    points: tl(lang, { fr: 'points', ar: 'نقطة', tr: 'puan', ru: 'баллов', de: 'Punkte', en: 'points', es: 'puntos', it: 'punti' }),
    worth: tl(lang, { fr: 'soit', ar: 'أي', tr: 'yani', ru: 'это', de: 'das sind', en: 'worth', es: 'equivale a', it: 'pari a' }),
    spent: tl(lang, { fr: 'Total dépensé', ar: 'إجمالي الإنفاق', tr: 'Toplam harcama', ru: 'Всего потрачено', de: 'Insgesamt ausgegeben', en: 'Total spent', es: 'Total gastado', it: 'Totale speso' }),
    toNext: tl(lang, {
      fr: `Plus que ${toNextTnd} TND pour atteindre ${nextLabel}`,
      ar: `تبقّى ${toNextTnd} TND للوصول إلى ${nextLabel}`,
      tr: `${nextLabel} seviyesine ${toNextTnd} TND kaldı`,
      ru: `До уровня ${nextLabel} осталось ${toNextTnd} TND`,
      de: `Noch ${toNextTnd} TND bis ${nextLabel}`,
      en: `${toNextTnd} TND more to reach ${nextLabel}`,
      es: `Faltan ${toNextTnd} TND para alcanzar ${nextLabel}`,
      it: `Mancano ${toNextTnd} TND per raggiungere ${nextLabel}`,
    }),
    topTier: tl(lang, {
      fr: 'Vous êtes au niveau le plus haut.',
      ar: 'أنتِ في أعلى مستوى.',
      tr: 'En üst seviyedesiniz.',
      ru: 'Вы на высшем уровне.',
      de: 'Sie sind auf der höchsten Stufe.',
      en: 'You are at the highest tier.',
      es: 'Estás en el nivel más alto.',
      it: 'Sei al livello più alto.',
    }),
    guestMode: tl(lang, { fr: 'Mode invitée', ar: 'وضع الزائرة', tr: 'Misafir modu', ru: 'Гостевой режим', de: 'Gastmodus', en: 'Guest mode', es: 'Modo invitada', it: 'Modalità ospite' }),
    guestWarning: tl(lang, {
      fr: 'Ces points sont enregistrés dans ce navigateur uniquement. Créez un compte pour les conserver et pour que vos achats comptent.',
      ar: 'هذه النقاط محفوظة في هذا المتصفح فقط. أنشئي حساباً للاحتفاظ بها ولكي تُحتسب مشترياتكِ.',
      tr: 'Bu puanlar yalnızca bu tarayıcıda saklanır. Onları korumak ve alışverişlerinizin sayılması için bir hesap oluşturun.',
      ru: 'Эти баллы хранятся только в этом браузере. Создайте аккаунт, чтобы сохранить их и чтобы покупки засчитывались.',
      de: 'Diese Punkte werden nur in diesem Browser gespeichert. Legen Sie ein Konto an, um sie zu behalten und damit Ihre Käufe zählen.',
      en: 'These points are kept in this browser only. Create an account to keep them and to have your purchases counted.',
      es: 'Estos puntos se guardan solo en este navegador. Crea una cuenta para conservarlos y para que tus compras cuenten.',
      it: 'Questi punti sono salvati solo in questo browser. Crea un account per conservarli e per far contare i tuoi acquisti.',
    }),
    createAccount: tl(lang, { fr: 'Créer un compte', ar: 'إنشاء حساب', tr: 'Hesap oluştur', ru: 'Создать аккаунт', de: 'Konto erstellen', en: 'Create an account', es: 'Crear una cuenta', it: 'Crea un account' }),
    signOut: tl(lang, { fr: 'Se déconnecter', ar: 'تسجيل الخروج', tr: 'Çıkış yap', ru: 'Выйти', de: 'Abmelden', en: 'Sign out', es: 'Cerrar sesión', it: 'Esci' }),
    howCredited: tl(lang, {
      fr: 'Les points d\'une commande sont ajoutés par notre équipe après confirmation de votre paiement.',
      ar: 'تُضاف نقاط الطلب من فريقنا بعد تأكيد الدفع.',
      tr: 'Sipariş puanları, ödemeniz onaylandıktan sonra ekibimiz tarafından eklenir.',
      ru: 'Баллы за заказ начисляет наша команда после подтверждения оплаты.',
      de: 'Punkte für eine Bestellung werden von unserem Team nach Zahlungsbestätigung gutgeschrieben.',
      en: 'Points for an order are added by our team once your payment is confirmed.',
      es: 'Nuestro equipo añade los puntos de un pedido tras confirmar tu pago.',
      it: 'I punti di un ordine vengono aggiunti dal nostro team dopo la conferma del pagamento.',
    }),
  };

  const isGuest = mode === 'guest';
  const greeting = name ? `${t.hello} ${name}` : t.yourAccount;

  return (
    <div
      className="rewards-reveal max-w-3xl mx-auto"
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{
        backgroundColor: 'var(--tb-bg-secondary)',
        borderRadius: '16px',
        boxShadow: '0 6px 32px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        textAlign: isRTL ? 'right' : 'left',
      }}
    >
      <div style={{ padding: '28px 28px 24px' }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', color: 'var(--tb-text)', fontWeight: 400 }}>
              {greeting}
            </p>
            {email && (
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-muted)', marginTop: '2px' }}>
                {email}
              </p>
            )}
          </div>
          <span
            className="inline-flex items-center gap-2"
            style={{
              backgroundColor: '#c8adad', color: '#ffffff', borderRadius: '100px',
              padding: '7px 15px', fontFamily: "'Inter', sans-serif", fontSize: '12.5px', fontWeight: 600,
            }}
          >
            <Crown size={14} />
            {tierLabel}
          </span>
        </div>

        {/* Balance */}
        <div className="flex items-baseline gap-3 flex-wrap" style={{ marginTop: '22px' }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '46px', lineHeight: 1, color: 'var(--tb-text)', fontWeight: 500 }}>
            {points.toLocaleString('fr-FR')}
          </span>
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', color: 'var(--tb-text-secondary)' }}>
            {t.points}
          </span>
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '13.5px', color: 'var(--tb-accent-text)' }}>
            · {t.worth} {pointsTnd} TND
          </span>
        </div>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)', marginTop: '6px' }}>
          {POINTS_PER_TND} {t.points} = 1 TND
        </p>

        {/* Progress to the next tier */}
        <div style={{ marginTop: '22px' }}>
          <div
            style={{
              height: '7px', borderRadius: '100px', overflow: 'hidden',
              backgroundColor: 'var(--tb-field-bg)', border: '1px solid var(--glass-border)',
            }}
          >
            <div
              style={{
                height: '100%', width: `${Math.round(progress * 100)}%`,
                backgroundColor: '#c8adad', borderRadius: '100px',
                transition: 'width 0.6s ease',
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-3 flex-wrap" style={{ marginTop: '9px' }}>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-secondary)' }}>
              {nextTier ? t.toNext : t.topTier}
            </p>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}>
              {t.spent}: {spendTnd.toLocaleString('fr-FR')} TND
            </p>
          </div>
        </div>
      </div>

      {/* Guest notice, or how order points arrive */}
      <div
        style={{
          borderTop: '1px solid var(--glass-border)',
          backgroundColor: 'var(--tb-surface)',
          padding: '16px 28px',
        }}
      >
        {isGuest ? (
          <div className="flex items-start gap-3 flex-wrap">
            <Sparkles size={16} color="var(--tb-accent-text)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', fontWeight: 600, color: 'var(--tb-text)' }}>
                {t.guestMode}
              </p>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-secondary)', lineHeight: 1.6, marginTop: '2px' }}>
                {t.guestWarning}
              </p>
            </div>
            <button
              onClick={openLogin}
              className="transition-opacity hover:opacity-85"
              style={{
                padding: '9px 18px', borderRadius: '100px', border: 'none', cursor: 'pointer',
                backgroundColor: 'var(--tb-text)', color: 'var(--tb-bg)',
                fontFamily: "'Inter', sans-serif", fontSize: '12.5px', fontWeight: 500,
              }}
            >
              {t.createAccount}
            </button>
          </div>
        ) : (
          <p className="flex items-start gap-2.5" style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-secondary)', lineHeight: 1.6 }}>
            <ShieldCheck size={15} color="var(--tb-accent-text)" style={{ flexShrink: 0, marginTop: '1px' }} />
            {t.howCredited}
          </p>
        )}
      </div>

      <div className="flex justify-end" style={{ padding: '10px 20px 12px' }}>
        <button
          onClick={() => void signOut()}
          className="inline-flex items-center gap-2 transition-colors hover:text-[#d4a5a5]"
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '8px 10px',
            fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)',
          }}
        >
          <LogOut size={13} style={{ transform: isRTL ? 'rotate(180deg)' : undefined }} />
          {t.signOut}
        </button>
      </div>
    </div>
  );
}
