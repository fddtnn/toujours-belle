/* Les reclamations, cote cliente.
 *
 * Une seule route porte les trois moments : le formulaire, l'accuse avec le
 * code et le lien, et le fil lui-meme. Le fil s'ouvre avec ?t=<jeton>, et
 * le jeton se garde aussi dans le navigateur, pour que la liste « mes
 * reclamations » soit la au retour sans rien avoir a coller.
 *
 * Rien de ce qui est affiche ici ne vient d'une table : tout passe par les
 * fonctions de supabase/complaints.sql.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Sparkles, ImagePlus, X, Copy, Check, RefreshCw, MessageSquare } from 'lucide-react';
import { useLanguage, tl } from '../context/LanguageContext';
import { useGoBack } from '../components/BackButton';
import { useAccount } from '../context/AccountContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { sendComplaintEmail } from '../lib/orderEmail';
import {
  openComplaint, loadThread, replyToThread, uploadImage, imageProblem,
  keptTickets, keepTicket, threadLink, MAX_IMAGES,
  type Thread, type KeptTicket,
} from '../lib/complaints';

const SUBJECTS = [
  { fr: 'Commande non reçue', ar: 'الطلب لم يصل' },
  { fr: 'Produit abîmé', ar: 'منتج تالف' },
  { fr: 'Couleur ou longueur différente', ar: 'لون أو طول مختلف' },
  { fr: 'Erreur de taille', ar: 'مقاس خاطئ' },
  { fr: 'Problème de paiement', ar: 'مشكلة في الدفع' },
  { fr: 'Autre', ar: 'أخرى' },
];

const STATUS_WORDS = {
  open: { fr: 'Ouverte', ar: 'مفتوحة' },
  in_progress: { fr: 'En cours', ar: 'قيد المعالجة' },
  resolved: { fr: 'Résolue', ar: 'تم حلها' },
} as const;

const card: CSSProperties = {
  backgroundColor: 'var(--tb-surface)',
  border: '1px solid var(--tb-border)',
  borderRadius: '16px',
  padding: '20px',
};

const field: CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: '10px',
  border: '1px solid var(--tb-border)', backgroundColor: 'var(--tb-bg)',
  color: 'var(--tb-text)', fontFamily: "'Inter', sans-serif", fontSize: '15px',
  outline: 'none',
};

const label: CSSProperties = {
  fontFamily: "'Inter', sans-serif", fontSize: '12px',
  color: 'var(--tb-text-secondary)', display: 'block', marginBottom: '5px',
};

const primary: CSSProperties = {
  padding: '13px 24px', borderRadius: '10px', border: 'none',
  backgroundColor: 'var(--tb-text)', color: 'var(--tb-bg)',
  fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '13.5px',
  letterSpacing: '0.04em', cursor: 'pointer',
};

/* -------------------------------------------------- les photos en attente */

interface Picked { url: string; preview: string }

function Photos({ picked, onAdd, onDrop, busy, note }: {
  picked: Picked[];
  onAdd: (files: FileList) => void;
  onDrop: (url: string) => void;
  busy: boolean;
  note: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const full = picked.length >= MAX_IMAGES;
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {picked.map((p) => (
          <div key={p.url} style={{ position: 'relative' }}>
            <img
              src={p.preview}
              alt=""
              style={{
                width: '68px', height: '68px', objectFit: 'cover',
                borderRadius: '10px', border: '1px solid var(--tb-border)',
              }}
            />
            <button
              type="button"
              onClick={() => onDrop(p.url)}
              aria-label="Retirer"
              style={{
                position: 'absolute', top: '-6px', insetInlineEnd: '-6px',
                width: '22px', height: '22px', borderRadius: '999px',
                border: '1px solid var(--tb-border)', backgroundColor: 'var(--tb-bg)',
                color: 'var(--tb-text-muted)', cursor: 'pointer', lineHeight: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}

        {!full && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="flex flex-col items-center justify-center"
            style={{
              width: '68px', height: '68px', borderRadius: '10px',
              border: '1px dashed var(--tb-border)', backgroundColor: 'transparent',
              color: 'var(--tb-text-muted)', cursor: busy ? 'wait' : 'pointer', gap: '3px',
            }}
          >
            {busy ? <RefreshCw size={16} className="animate-spin" /> : <ImagePlus size={17} />}
          </button>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => { if (e.target.files?.length) onAdd(e.target.files); e.target.value = ''; }}
      />

      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
        {note}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- la page */

export default function Reclamation() {
  const { lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const [params, setParams] = useSearchParams();
  const { name: accountName, email: accountEmail, mode } = useAccount();

  const token = params.get('t') || '';

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0].fr);
  const [orderRef, setOrderRef] = useState('');
  const [body, setBody] = useState('');
  const [picked, setPicked] = useState<Picked[]>([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');

  const [done, setDone] = useState<KeptTicket | null>(null);
  const [copied, setCopied] = useState(false);

  const [thread, setThread] = useState<Thread | null>(null);
  const [threadState, setThreadState] = useState<'idle' | 'loading' | 'missing'>('idle');
  const [reply, setReply] = useState('');
  const [mine, setMine] = useState<KeptTicket[]>([]);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { setMine(keptTickets()); }, [done]);

  /* La cliente connectee n'a pas a retaper ce que la boutique sait deja. */
  useEffect(() => {
    if (mode !== 'none' && accountName && !name) setName(accountName);
    if (mode === 'user' && accountEmail && !contact) setContact(accountEmail);
  }, [mode, accountName, accountEmail, name, contact]);

  const fetchThread = useCallback(async (t: string) => {
    setThreadState('loading');
    const got = await loadThread(t);
    if (!got) { setThreadState('missing'); setThread(null); return; }
    /* Un lien ouvert sur un autre appareil : on le garde ici aussi. */
    keepTicket({ token: t, ref: got.ref, at: got.created_at });
    setThread(got);
    setThreadState('idle');
  }, []);

  useEffect(() => {
    if (!token) { setThread(null); setThreadState('idle'); return; }
    void fetchThread(token);
  }, [token, fetchThread]);

  const addPhotos = async (files: FileList) => {
    setErr('');
    setUploading(true);
    const room = MAX_IMAGES - picked.length;
    for (const file of Array.from(files).slice(0, room)) {
      const bad = imageProblem(file);
      if (bad === 'type') {
        setErr(tl(lang, { fr: 'Seules les photos JPG, PNG ou WEBP sont acceptées.', ar: 'الصور المقبولة فقط JPG أو PNG أو WEBP.' }));
        continue;
      }
      if (bad === 'size') {
        setErr(tl(lang, { fr: 'Cette photo est trop lourde.', ar: 'هذه الصورة ثقيلة جداً.' }));
        continue;
      }
      const url = await uploadImage(file);
      if (!url) {
        setErr(tl(lang, { fr: "La photo n'a pas pu être envoyée.", ar: 'تعذّر إرسال الصورة.' }));
        continue;
      }
      setPicked((p) => [...p, { url, preview: url }]);
    }
    setUploading(false);
  };

  const submit = async () => {
    setErr('');
    if (name.trim().length < 2) {
      setErr(tl(lang, { fr: 'Votre nom, s’il vous plaît.', ar: 'اكتبي اسمك من فضلك.' })); return;
    }
    if (body.trim().length < 10) {
      setErr(tl(lang, { fr: 'Dites-nous un peu plus — dix caractères au moins.', ar: 'اشرحي أكثر — عشرة أحرف على الأقل.' })); return;
    }
    setSending(true);
    const got = await openComplaint({
      name: name.trim(), contact: contact.trim(), subject,
      body: body.trim(), orderRef: orderRef.trim(), lang,
      images: picked.map((p) => p.url),
    });
    setSending(false);
    if (!got) {
      setErr(tl(lang, { fr: "L'envoi a échoué. Réessayez dans un instant.", ar: 'فشل الإرسال. حاولي بعد لحظة.' })); return;
    }
    /* La reclamation est enregistree : la boutique en est prevenue, mais
       sans jamais bloquer la cliente la-dessus. */
    void sendComplaintEmail({
      ref: got.ref, name: name.trim(), contact: contact.trim(), subject,
      orderRef: orderRef.trim(), body: body.trim(), lang, photos: picked.length,
    });

    setDone(got);
    setBody(''); setOrderRef(''); setPicked([]);
  };

  const sendReply = async () => {
    if (!token || reply.trim().length < 1) return;
    setSending(true);
    const ok = await replyToThread(token, reply.trim(), picked.map((p) => p.url));
    setSending(false);
    if (!ok) {
      setErr(tl(lang, { fr: "Le message n'est pas parti.", ar: 'لم تُرسل الرسالة.' })); return;
    }
    setReply(''); setPicked([]); setErr('');
    void fetchThread(token);
  };

  const copyLink = async (t: string) => {
    try {
      await navigator.clipboard.writeText(threadLink(t));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* le lien reste lisible a l'ecran */
    }
  };

  /* Une phrase fixe, pas un gabarit : une chaine construite a l'execution
     ne trouve pas sa cle dans les dictionnaires et resterait en francais
     dans les six langues qui passent par eux. */
  const photoNote = tl(lang, {
    fr: 'Trois photos au maximum — elles aident beaucoup.',
    ar: 'ثلاث صور كحد أقصى — تساعد كثيراً.',
  });

  /* ------------------------------------------------------------ l'ecran */

  return (
    <div style={{ backgroundColor: 'var(--tb-bg)', minHeight: '100vh' }} dir={isRTL ? 'rtl' : 'ltr'}>
      <nav
        className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 lg:px-10"
        style={{
          zIndex: 100, backgroundColor: 'rgba(250, 246, 244, 0.9)',
          backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--tb-border)',
        }}
      >
        <button
          onClick={goBack}
          className="flex items-center gap-2 hover:text-[#d4a5a5] transition-colors"
          style={{ color: 'var(--tb-text)', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <ArrowLeft size={20} style={{ transform: isRTL ? 'scaleX(-1)' : 'none' }} />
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

      <main className="pt-24 pb-20 px-5">
        <div className="mx-auto" style={{ maxWidth: '560px' }}>

          {!isSupabaseConfigured && (
            <div style={card}>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7 }}>
                {tl(lang, {
                  fr: 'Le suivi des réclamations n’est pas disponible pour le moment. Écrivez-nous sur WhatsApp.',
                  ar: 'متابعة الشكاوى غير متاحة حالياً. راسلينا على واتساب.',
                })}
              </p>
            </div>
          )}

          {/* ------------------------------------------------ un fil ouvert */}
          {isSupabaseConfigured && token && (
            <>
              {threadState === 'loading' && (
                <div className="flex justify-center py-10">
                  <RefreshCw size={22} className="animate-spin" style={{ color: 'var(--tb-text-muted)' }} />
                </div>
              )}

              {threadState === 'missing' && (
                <div style={card}>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7, marginBottom: '14px' }}>
                    {tl(lang, {
                      fr: 'Ce lien ne correspond à aucune réclamation.',
                      ar: 'هذا الرابط لا يطابق أي شكوى.',
                    })}
                  </p>
                  <button onClick={() => setParams({})} style={primary}>
                    {tl(lang, { fr: 'En ouvrir une', ar: 'افتحي واحدة' })}
                  </button>
                </div>
              )}

              {thread && threadState === 'idle' && (
                <>
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div style={{ minWidth: 0 }}>
                      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.5rem, 5vw, 2rem)', color: 'var(--tb-text)' }}>
                        {tl(lang, { fr: 'Votre réclamation', ar: 'شكواك' })}
                      </h1>
                      <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: '13px', color: 'var(--tb-accent-text)' }}>
                        {thread.ref}
                      </code>
                      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-muted)' }}>
                        {' · '}{tl(lang, STATUS_WORDS[thread.status])}
                      </span>
                    </div>
                    <button
                      onClick={() => { void fetchThread(token); }}
                      aria-label={tl(lang, { fr: 'Actualiser', ar: 'تحديث' })}
                      style={{ ...primary, backgroundColor: 'transparent', color: 'var(--tb-text-muted)', padding: '8px' }}
                    >
                      <RefreshCw size={16} />
                    </button>
                  </div>

                  <div className="flex flex-col gap-3 mb-5">
                    {thread.messages.map((m, i) => {
                      const shop = m.author === 'shop';
                      return (
                        <div
                          key={i}
                          style={{
                            ...card, padding: '14px 16px',
                            backgroundColor: shop ? 'var(--tb-accent-soft, var(--tb-surface))' : 'var(--tb-surface)',
                            borderColor: shop ? 'var(--tb-accent-text)' : 'var(--tb-border)',
                            marginInlineStart: shop ? 0 : '28px',
                            marginInlineEnd: shop ? '28px' : 0,
                          }}
                        >
                          <p style={{
                            fontFamily: "'Inter', sans-serif", fontSize: '11px',
                            letterSpacing: '0.08em', textTransform: 'uppercase',
                            color: shop ? 'var(--tb-accent-text)' : 'var(--tb-text-muted)',
                            marginBottom: '6px',
                          }}>
                            {shop
                              ? tl(lang, { fr: 'Toujours Belle', ar: 'توجور بيل' })
                              : tl(lang, { fr: 'Vous', ar: 'أنتِ' })}
                            {' · '}
                            {new Date(m.created_at).toLocaleString(lang === 'ar' ? 'ar-TN' : 'fr-FR')}
                          </p>
                          <p style={{
                            fontFamily: "'Inter', sans-serif", fontSize: '14.5px',
                            color: 'var(--tb-text)', lineHeight: 1.7, whiteSpace: 'pre-wrap',
                          }}>
                            {m.body}
                          </p>
                          {m.images.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {m.images.map((src) => (
                                <a key={src} href={src} target="_blank" rel="noreferrer">
                                  <img
                                    src={src}
                                    alt=""
                                    loading="lazy"
                                    style={{
                                      width: '78px', height: '78px', objectFit: 'cover',
                                      borderRadius: '10px', border: '1px solid var(--tb-border)',
                                    }}
                                  />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div style={card}>
                    <label style={label}>{tl(lang, { fr: 'Ajouter un mot', ar: 'أضيفي رسالة' })}</label>
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value.slice(0, 2000))}
                      rows={3}
                      style={{ ...field, resize: 'vertical', marginBottom: '12px' }}
                    />
                    <div className="mb-3">
                      <Photos
                        picked={picked}
                        onAdd={(f) => { void addPhotos(f); }}
                        onDrop={(u) => setPicked((p) => p.filter((x) => x.url !== u))}
                        busy={uploading}
                        note={photoNote}
                      />
                    </div>
                    {err && (
                      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: '#c0616f', marginBottom: '10px' }}>
                        {err}
                      </p>
                    )}
                    <button
                      onClick={() => { void sendReply(); }}
                      disabled={sending || uploading || reply.trim().length === 0}
                      style={{ ...primary, width: '100%', opacity: sending || reply.trim().length === 0 ? 0.55 : 1 }}
                    >
                      {sending ? '…' : tl(lang, { fr: 'Envoyer', ar: 'إرسال' })}
                    </button>
                  </div>

                  <button
                    onClick={() => { void copyLink(token); }}
                    className="flex items-center gap-2 mt-5 mx-auto"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontFamily: "'Inter', sans-serif", fontSize: '12.5px',
                      color: 'var(--tb-text-muted)',
                    }}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied
                      ? tl(lang, { fr: 'Lien copié', ar: 'نُسخ الرابط' })
                      : tl(lang, { fr: 'Copier le lien de suivi', ar: 'انسخي رابط المتابعة' })}
                  </button>
                </>
              )}
            </>
          )}

          {/* ----------------------------------------- l'accuse de reception */}
          {isSupabaseConfigured && !token && done && (
            <div style={{ ...card, textAlign: 'center' }}>
              <Check size={26} style={{ color: 'var(--tb-accent-text)', margin: '0 auto 8px' }} />
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: 'var(--tb-text)', marginBottom: '6px' }}>
                {tl(lang, { fr: 'C’est noté', ar: 'وصلتنا' })}
              </h1>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>
                {tl(lang, {
                  fr: 'Nous répondons sous 48 h. Gardez ce numéro, et le lien ci-dessous pour relire la réponse.',
                  ar: 'نرد خلال 48 ساعة. احتفظي بهذا الرقم وبالرابط لقراءة الرد.',
                })}
              </p>
              <div style={{
                backgroundColor: 'var(--tb-bg)', border: '1px solid var(--tb-border)',
                borderRadius: '10px', padding: '12px', marginBottom: '14px',
              }}>
                <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: '19px', color: 'var(--tb-accent-text)', letterSpacing: '0.06em' }}>
                  {done.ref}
                </code>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <button onClick={() => { setParams({ t: done.token }); setDone(null); }} style={primary}>
                  {tl(lang, { fr: 'Voir ma réclamation', ar: 'عرض شكواي' })}
                </button>
                <button
                  onClick={() => { void copyLink(done.token); }}
                  style={{ ...primary, backgroundColor: 'transparent', color: 'var(--tb-text-secondary)', border: '1px solid var(--tb-border)' }}
                >
                  {copied
                    ? tl(lang, { fr: 'Lien copié', ar: 'نُسخ الرابط' })
                    : tl(lang, { fr: 'Copier le lien', ar: 'انسخي الرابط' })}
                </button>
              </div>
            </div>
          )}

          {/* ----------------------------------------------- le formulaire */}
          {isSupabaseConfigured && !token && !done && (
            <>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.6rem, 5vw, 2.1rem)', color: 'var(--tb-text)', marginBottom: '6px' }}>
                {tl(lang, { fr: 'Une réclamation', ar: 'شكوى' })}
              </h1>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-secondary)', lineHeight: 1.7, marginBottom: '20px' }}>
                {tl(lang, {
                  fr: 'Dites-nous ce qui ne va pas. Vous recevrez un numéro de suivi, et notre réponse s’affichera ici même.',
                  ar: 'اكتبي لنا ما المشكلة. ستحصلين على رقم متابعة، وردّنا يظهر لك في نفس الصفحة.',
                })}
              </p>

              <div style={card}>
                <div className="mb-3">
                  <label style={label}>{tl(lang, { fr: 'Votre nom', ar: 'اسمك' })}</label>
                  <input value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} style={field} autoComplete="name" />
                </div>

                <div className="mb-3">
                  <label style={label}>{tl(lang, { fr: 'E-mail ou téléphone', ar: 'البريد أو الهاتف' })}</label>
                  <input value={contact} onChange={(e) => setContact(e.target.value.slice(0, 120))} style={field} />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mb-3">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <label style={label}>{tl(lang, { fr: 'Sujet', ar: 'الموضوع' })}</label>
                    <select value={subject} onChange={(e) => setSubject(e.target.value)} style={field}>
                      {SUBJECTS.map((s) => (
                        <option key={s.fr} value={s.fr}>{tl(lang, s)}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <label style={label}>{tl(lang, { fr: 'N° de commande', ar: 'رقم الطلب' })}</label>
                    <input
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value.slice(0, 60))}
                      placeholder={tl(lang, { fr: 'facultatif', ar: 'اختياري' })}
                      style={field}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label style={label}>
                    {tl(lang, { fr: 'Votre message', ar: 'رسالتك' })}
                    {/* dir=ltr : en arabe, « 0 / 2000 » se retournerait en
                        « 2000 / 0 ». Un compteur se lit dans un seul sens. */}
                    <span dir="ltr" style={{ float: isRTL ? 'left' : 'right', color: 'var(--tb-text-muted)' }}>
                      {body.length} / 2000
                    </span>
                  </label>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value.slice(0, 2000))}
                    rows={5}
                    style={{ ...field, resize: 'vertical' }}
                  />
                </div>

                <div className="mb-4">
                  <label style={label}>{tl(lang, { fr: 'Photos', ar: 'صور' })}</label>
                  <Photos
                    picked={picked}
                    onAdd={(f) => { void addPhotos(f); }}
                    onDrop={(u) => setPicked((p) => p.filter((x) => x.url !== u))}
                    busy={uploading}
                    note={photoNote}
                  />
                </div>

                {err && (
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: '#c0616f', marginBottom: '10px' }}>
                    {err}
                  </p>
                )}

                <button
                  onClick={() => { void submit(); }}
                  disabled={sending || uploading}
                  style={{ ...primary, width: '100%', opacity: sending || uploading ? 0.55 : 1 }}
                >
                  {sending ? '…' : tl(lang, { fr: 'Envoyer', ar: 'إرسال' })}
                </button>
              </div>

              {/* ------------------------------------ mes reclamations */}
              {mine.length > 0 && (
                <div className="mt-8">
                  <p style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '11px', letterSpacing: '0.1em',
                    textTransform: 'uppercase', color: 'var(--tb-text-muted)', marginBottom: '10px',
                  }}>
                    {tl(lang, { fr: 'Mes réclamations', ar: 'شكاواي' })}
                  </p>
                  <div className="flex flex-col gap-2">
                    {mine.map((k) => (
                      <button
                        key={k.token}
                        onClick={() => setParams({ t: k.token })}
                        className="flex items-center gap-3 text-start"
                        style={{
                          ...card, padding: '12px 14px', cursor: 'pointer', width: '100%',
                        }}
                      >
                        <MessageSquare size={15} style={{ color: 'var(--tb-accent-text)', flex: 'none' }} />
                        <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: '13px', color: 'var(--tb-text)' }}>
                          {k.ref}
                        </code>
                        <span style={{ flex: 1 }} />
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}>
                          {new Date(k.at).toLocaleDateString(lang === 'ar' ? 'ar-TN' : 'fr-FR')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
