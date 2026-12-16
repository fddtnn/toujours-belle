import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  isAdmin, listOrders, listBaskets, setOrderStatus, deleteOrder, deleteBasket,
  type OrderRow, type BasketRow,
} from '../lib/shopDb';
import type { OrderLine } from '../lib/orderEmail';
import { useCurrency } from '../context/CurrencyContext';
import { Search, RefreshCw, Package, ShoppingBag, Trash2, BarChart3, LifeBuoy } from 'lucide-react';
import AdminStats from '../components/AdminStats';
import AdminComplaints from '../components/AdminComplaints';

/* The shop's own page: every order, and every basket that was filled and
 * left behind. It is not linked from the site and it is not protected by
 * being unlisted - the database refuses to return a single row to anyone
 * whose signed-in address is not in public.admins. This page can only show
 * what the policies already allow.
 *
 * Written in English only: one person reads it. */

/* The value on the left is the one already stored in the database: it is
   left untouched, so every order recorded so far keeps its status. Only
   the word on the button changed. */
const STATUSES: [value: string, label: string][] = [
  ['new', 'New'],
  ['appelée', 'Called'],
  ['payée', 'Paid'],
  ['expédiée', 'Shipped'],
  ['annulée', 'Cancelled'],
];

/* The delete controls: the same pill as a status, in the warning colour. */
const delBtn: CSSProperties = {
  padding: '6px 12px', borderRadius: '999px', cursor: 'pointer',
  border: '1px solid var(--tb-border)', backgroundColor: 'transparent',
  color: 'var(--tb-text-muted)',
  fontFamily: "'Inter', sans-serif", fontSize: '11.5px',
};

/* Le chemin d'une photo est enregistre tel qu'il etait dans le navigateur
   de la cliente. Le site vit a deux adresses, dont l'une sert tout sous
   /toujours-belle/ : un panier ouvert la-bas arrive ici avec ce prefixe
   colle devant, et l'image se perd. On ramene donc chaque chemin a sa
   forme nue, puis on lui remet la base de l'adresse ou l'on se trouve. */
function photoIci(src: string): string {
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const nu = src.replace(/^.*?(?=\/images\/)/, '');
  if (!nu.startsWith('/images/')) return src;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  return base + nu;
}

function Lines({ lines }: { lines: OrderLine[] }) {
  const { price } = useCurrency();
  return (
    <div className="flex flex-col gap-2">
      {lines.map((l, i) => (
        <div key={i} className="flex gap-3 items-start">
          {l.image ? (
            <img
              src={photoIci(l.image)}
              alt=""
              style={{
                width: '54px', height: '72px', objectFit: 'cover', objectPosition: 'top',
                borderRadius: '8px', backgroundColor: 'var(--tb-surface)', flex: 'none',
              }}
              loading="lazy"
            />
          ) : (
            <div
              style={{
                width: '54px', height: '72px', borderRadius: '8px', flex: 'none',
                backgroundColor: 'var(--tb-surface)',
              }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', fontWeight: 500, color: 'var(--tb-text)' }}>
              {l.name} <span style={{ color: 'var(--tb-text-muted)' }}>×{l.qty}</span>
            </p>
            {l.options?.filter(Boolean).length > 0 && (
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-secondary)', lineHeight: 1.5 }}>
                {l.options.filter(Boolean).join(' · ')}
              </p>
            )}
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: 'var(--tb-text-muted)' }}>
              {price(l.unitPrice)} × {l.qty} = {price(l.unitPrice * l.qty)}
            </p>
            {l.id && (
              <code
                style={{
                  fontFamily: 'ui-monospace, monospace', fontSize: '11px',
                  color: 'var(--tb-accent-text)', wordBreak: 'break-all',
                }}
              >
                {l.id}
              </code>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Admin() {
  const { price } = useCurrency();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [baskets, setBaskets] = useState<BasketRow[]>([]);
  const [tab, setTab] = useState<'orders' | 'baskets' | 'stats' | 'complaints'>('orders');
  const [q, setQ] = useState('');
  /* the row waiting for a second click: deleting is final */
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const load = useCallback(async () => {
    const ok = await isAdmin();
    setAllowed(ok);
    if (ok) {
      setOrders(await listOrders());
      setBaskets(await listBaskets());
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    void load();
    const { data } = supabase.auth.onAuthStateChange(() => { void load(); });
    return () => data.subscription.unsubscribe();
  }, [load]);

  const send = async () => {
    if (!supabase) return;
    setBusy(true); setMsg('');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(), options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setStep('code');
  };

  const verify = async () => {
    if (!supabase) return;
    setBusy(true); setMsg('');
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(), token: code.trim(), type: 'email',
    });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    void load();
  };

  const match = (text: string) => text.toLowerCase().includes(q.trim().toLowerCase());

  const shownOrders = useMemo(() => orders.filter((o) => !q.trim() || match(
    [o.ref ?? '', o.name, o.phone, o.whatsapp ?? '', o.email ?? '', o.city, o.address, o.note, o.status,
     ...o.lines.map((l) => `${l.name} ${l.id ?? ''} ${l.options?.join(' ') ?? ''}`)].join(' '),
  )), [orders, q]);

  const shownBaskets = useMemo(() => baskets.filter((b) => !q.trim() || match(
    [b.visitor, b.customer ?? '', ...b.lines.map((l) => `${l.name} ${l.id ?? ''} ${l.options?.join(' ') ?? ''}`)].join(' '),
  )), [baskets, q]);

  const box: React.CSSProperties = {
    backgroundColor: 'var(--tb-surface)',
    border: '1px solid var(--tb-border)',
    borderRadius: '16px',
    padding: '18px',
  };
  const field: React.CSSProperties = {
    width: '100%', padding: '13px 15px', borderRadius: '10px',
    border: '1px solid var(--tb-border)', backgroundColor: 'var(--tb-bg)',
    color: 'var(--tb-text)', fontFamily: "'Inter', sans-serif", fontSize: '15px',
    outline: 'none',
  };
  const btn: React.CSSProperties = {
    padding: '12px 24px', borderRadius: '10px', border: 'none',
    backgroundColor: 'var(--tb-text)', color: 'var(--tb-bg)',
    fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '13px',
    letterSpacing: '0.06em', cursor: 'pointer',
  };

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center px-5" style={{ backgroundColor: 'var(--tb-bg)' }}>
        <p style={{ fontFamily: "'Inter', sans-serif", color: 'var(--tb-text-secondary)' }}>
          Supabase is not configured in this build.
        </p>
      </main>
    );
  }

  if (!ready) {
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--tb-bg)' }}>
        <RefreshCw size={22} className="animate-spin" style={{ color: 'var(--tb-text-muted)' }} />
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-5 py-20" style={{ backgroundColor: 'var(--tb-bg)' }}>
        <div className="w-full" style={{ ...box, maxWidth: '380px' }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '24px', color: 'var(--tb-text)', marginBottom: '6px' }}>
            Administration
          </h1>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-muted)', marginBottom: '18px' }}>
            Shop staff only.
          </p>

          {step === 'email' ? (
            <>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="your e-mail" style={field} autoComplete="email"
              />
              <button onClick={send} disabled={busy || !email.trim()} style={{ ...btn, width: '100%', marginTop: '12px' }}>
                {busy ? '…' : 'Send me the code'}
              </button>
            </>
          ) : (
            <>
              <input
                type="text" inputMode="numeric" value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="code from the e-mail" style={{ ...field, textAlign: 'center', letterSpacing: '0.4em' }}
              />
              <button onClick={verify} disabled={busy || code.length < 6} style={{ ...btn, width: '100%', marginTop: '12px' }}>
                {busy ? '…' : 'Enter'}
              </button>
            </>
          )}

          {msg && (
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: '#c0616f', marginTop: '12px' }}>
              {msg}
            </p>
          )}
        </div>
      </main>
    );
  }

  const list = tab === 'orders' ? shownOrders : shownBaskets;

  return (
    <main className="min-h-screen px-4 sm:px-6 py-14" style={{ backgroundColor: 'var(--tb-bg)' }}>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.6rem, 4vw, 2.1rem)', color: 'var(--tb-text)' }}>
            {tab === 'stats' ? 'Visitors'
              : tab === 'complaints' ? 'Complaints'
              : tab === 'baskets' ? 'Baskets' : 'Orders'}
          </h1>
          <button
            onClick={() => { void load(); }}
            style={{ ...btn, backgroundColor: 'transparent', color: 'var(--tb-text-muted)', padding: '8px' }}
            aria-label="Refresh"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {([
            ['orders', `Orders (${orders.length})`, ShoppingBag],
            ['baskets', `Baskets (${baskets.length})`, Package],
            ['complaints', 'Complaints', LifeBuoy],
            ['stats', 'Visitors', BarChart3],
          ] as const).map(([k, label, Icon]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className="flex items-center gap-2"
              style={{
                padding: '10px 16px', borderRadius: '999px', cursor: 'pointer',
                border: '1px solid var(--tb-border)',
                backgroundColor: tab === k ? 'var(--tb-text)' : 'transparent',
                color: tab === k ? 'var(--tb-bg)' : 'var(--tb-text-secondary)',
                fontFamily: "'Inter', sans-serif", fontSize: '13px', fontWeight: 500,
              }}
            >
              <Icon size={15} />{label}
            </button>
          ))}
        </div>

        {tab !== 'stats' && (
        <div className="relative mb-6">
          <Search
            size={16}
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--tb-text-muted)' }}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="name, phone, city, product, reference…"
            style={{ ...field, paddingLeft: '40px' }}
          />
        </div>
        )}

        {tab === 'stats' && <AdminStats />}
        {tab === 'complaints' && <AdminComplaints search={q} />}

        {tab !== 'stats' && tab !== 'complaints' && list.length === 0 && (
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-muted)' }}>
            Nothing to show.
          </p>
        )}

        <div className="flex flex-col gap-4">
          {tab === 'orders' && shownOrders.map((o) => (
            <div key={o.id} style={box}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  {/* Le numero que la cliente a sous les yeux. Elle le dira
                      au telephone ; il se cherche donc ici, et se lit en
                      premier. Les commandes d'avant n'en ont pas. */}
                  {o.ref && (
                    <p
                      dir="ltr"
                      style={{
                        fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 600,
                        letterSpacing: '0.06em', color: 'var(--tb-accent-text)', marginBottom: '2px',
                      }}
                    >
                      {o.ref}
                    </p>
                  )}
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-text)' }}>
                    {o.name}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)' }}>
                    <a href={`tel:${o.phone}`} style={{ color: 'inherit' }}>{o.phone}</a> · {o.city}
                  </p>
                  {/* One tap opens the chat, one tap opens the mail. Orders
                      placed before these two fields existed have neither. */}
                  {(o.whatsapp || o.email) && (
                    <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)' }}>
                      {o.whatsapp && (
                        <a
                          href={`https://wa.me/${o.whatsapp.replace(/[^\d]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'inherit' }}
                        >
                          {o.whatsapp}
                        </a>
                      )}
                      {o.whatsapp && o.email ? ' · ' : ''}
                      {o.email && (
                        <a href={`mailto:${o.email}`} style={{ color: 'inherit' }}>{o.email}</a>
                      )}
                    </p>
                  )}
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-muted)' }}>
                    {o.address}
                  </p>
                </div>
                <div className="text-end" style={{ flex: 'none' }}>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-accent-text)' }}>
                    {price(o.total)}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                    {new Date(o.created_at).toLocaleString('en-GB')}
                  </p>
                  {/* All the browser ever learns is that the mail relay took
                      the message. Whether it then reached the inbox, or was
                      binned on the way, happens out of our sight - so this
                      says what was actually observed, and no more. An order
                      is never lost either way: it is on this page. */}
                  <p
                    style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: o.emailed ? 'var(--tb-text-muted)' : '#c0616f' }}
                    title={o.emailed
                      ? 'The mail relay accepted the message. If it is not in the inbox, look in spam.'
                      : 'The mail relay refused the message. Nothing was sent.'}
                  >
                    {o.emailed ? 'mail accepted by the relay' : 'MAIL REFUSED — nothing sent'} · {o.lang}
                  </p>
                </div>
              </div>

              <Lines lines={o.lines} />

              {o.note && (
                <p className="mt-3" style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)', fontStyle: 'italic' }}>
                  « {o.note} »
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-4">
                {STATUSES.map(([st, label]) => (
                  <button
                    key={st}
                    onClick={async () => {
                      if (await setOrderStatus(o.id, st)) {
                        setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, status: st } : x)));
                      }
                    }}
                    style={{
                      padding: '6px 12px', borderRadius: '999px', cursor: 'pointer',
                      border: '1px solid var(--tb-border)',
                      backgroundColor: o.status === st ? 'var(--tb-text)' : 'transparent',
                      color: o.status === st ? 'var(--tb-bg)' : 'var(--tb-text-muted)',
                      fontFamily: "'Inter', sans-serif", fontSize: '11.5px',
                    }}
                  >
                    {label}
                  </button>
                ))}

                <span style={{ flex: 1 }} />

                {confirmDel === o.id ? (
                  <>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: '#c0616f' }}>
                      Delete for good?
                    </span>
                    <button
                      onClick={async () => {
                        if (await deleteOrder(o.id)) {
                          setOrders((prev) => prev.filter((x) => x.id !== o.id));
                        }
                        setConfirmDel(null);
                      }}
                      style={{ ...delBtn, backgroundColor: '#c0616f', color: '#fff', borderColor: '#c0616f' }}
                    >
                      Yes
                    </button>
                    <button onClick={() => setConfirmDel(null)} style={delBtn}>No</button>
                  </>
                ) : (
                  <button
                    onClick={() => setConfirmDel(o.id)}
                    title="Delete this order"
                    style={{ ...delBtn, color: '#c0616f', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}

          {tab === 'baskets' && shownBaskets.map((b) => (
            <div key={b.visitor} style={box}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div style={{ minWidth: 0 }}>
                  {/* Who filled this basket. The name on its own proves
                      nothing - it comes from the browser - but user_id is
                      checked against the signed-in account, and that is what
                      tells a customer from a visitor who typed a first name. */}
                  <p style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600,
                    color: b.customer ? 'var(--tb-text)' : 'var(--tb-text-muted)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {b.customer || 'Guest'}
                    {b.customer && !b.user_id && (
                      <span style={{ fontWeight: 400, fontSize: '12px', color: 'var(--tb-text-muted)' }}>
                        {' · guest'}
                      </span>
                    )}
                    {b.user_id && (
                      <span style={{ fontWeight: 400, fontSize: '12px', color: 'var(--tb-accent-text)' }}>
                        {' · account'}
                      </span>
                    )}
                  </p>
                  <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                    {b.visitor.slice(0, 12)}…
                  </code>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: b.ordered ? 'var(--tb-text-muted)' : '#c0616f' }}>
                    {b.ordered ? 'ordered' : 'abandoned basket'}
                  </p>
                </div>
                <div className="text-end" style={{ flex: 'none' }}>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-accent-text)' }}>
                    {price(b.total)}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                    {new Date(b.updated_at).toLocaleString('en-GB')}
                  </p>
                </div>
              </div>
              <Lines lines={b.lines} />

              <div className="flex items-center gap-2 mt-4">
                <span style={{ flex: 1 }} />
                {confirmDel === b.visitor ? (
                  <>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: '#c0616f' }}>
                      Delete for good?
                    </span>
                    <button
                      onClick={async () => {
                        if (await deleteBasket(b.visitor)) {
                          setBaskets((prev) => prev.filter((x) => x.visitor !== b.visitor));
                        }
                        setConfirmDel(null);
                      }}
                      style={{ ...delBtn, backgroundColor: '#c0616f', color: '#fff', borderColor: '#c0616f' }}
                    >
                      Yes
                    </button>
                    <button onClick={() => setConfirmDel(null)} style={delBtn}>No</button>
                  </>
                ) : (
                  <button
                    onClick={() => setConfirmDel(b.visitor)}
                    title="Delete this basket"
                    style={{ ...delBtn, color: '#c0616f', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={async () => { await supabase?.auth.signOut(); void load(); }}
          className="mt-10"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: "'Inter', sans-serif", fontSize: '12.5px',
            color: 'var(--tb-text-muted)', textDecoration: 'underline',
          }}
        >
          Sign out
        </button>
      </div>
    </main>
  );
}
