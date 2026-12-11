import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  isAdmin, listOrders, listBaskets, setOrderStatus, deleteOrder, deleteBasket,
  type OrderRow, type BasketRow,
} from '../lib/shopDb';
import type { OrderLine } from '../lib/orderEmail';
import { useCurrency } from '../context/CurrencyContext';
import { Search, RefreshCw, Package, ShoppingBag, Trash2, BarChart3 } from 'lucide-react';
import AdminStats from '../components/AdminStats';

/* The shop's own page: every order, and every basket that was filled and
 * left behind. It is not linked from the site and it is not protected by
 * being unlisted - the database refuses to return a single row to anyone
 * whose signed-in address is not in public.admins. This page can only show
 * what the policies already allow.
 *
 * Written in French only: one person reads it. */

const STATUSES = ['new', 'appelée', 'payée', 'expédiée', 'annulée'];

/* The delete controls: the same pill as a status, in the warning colour. */
const delBtn: CSSProperties = {
  padding: '6px 12px', borderRadius: '999px', cursor: 'pointer',
  border: '1px solid var(--tb-border)', backgroundColor: 'transparent',
  color: 'var(--tb-text-muted)',
  fontFamily: "'Inter', sans-serif", fontSize: '11.5px',
};

function Lines({ lines }: { lines: OrderLine[] }) {
  const { price } = useCurrency();
  return (
    <div className="flex flex-col gap-2">
      {lines.map((l, i) => (
        <div key={i} className="flex gap-3 items-start">
          {l.image ? (
            <img
              src={l.image}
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
  const [tab, setTab] = useState<'orders' | 'baskets' | 'stats'>('orders');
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
    [o.name, o.phone, o.city, o.address, o.note, o.status,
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
          Supabase n’est pas configuré sur cette build.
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
            Réservé à la boutique.
          </p>

          {step === 'email' ? (
            <>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="votre e-mail" style={field} autoComplete="email"
              />
              <button onClick={send} disabled={busy || !email.trim()} style={{ ...btn, width: '100%', marginTop: '12px' }}>
                {busy ? '…' : 'Recevoir le code'}
              </button>
            </>
          ) : (
            <>
              <input
                type="text" inputMode="numeric" value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="code reçu par e-mail" style={{ ...field, textAlign: 'center', letterSpacing: '0.4em' }}
              />
              <button onClick={verify} disabled={busy || code.length < 6} style={{ ...btn, width: '100%', marginTop: '12px' }}>
                {busy ? '…' : 'Entrer'}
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
            {tab === 'stats' ? 'Visiteurs' : 'Commandes'}
          </h1>
          <button
            onClick={() => { void load(); }}
            style={{ ...btn, backgroundColor: 'transparent', color: 'var(--tb-text-muted)', padding: '8px' }}
            aria-label="Rafraîchir"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {([
            ['orders', `Commandes (${orders.length})`, ShoppingBag],
            ['baskets', `Paniers (${baskets.length})`, Package],
            ['stats', 'Visiteurs', BarChart3],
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
            placeholder="nom, téléphone, ville, produit, référence…"
            style={{ ...field, paddingLeft: '40px' }}
          />
        </div>
        )}

        {tab === 'stats' && <AdminStats />}

        {tab !== 'stats' && list.length === 0 && (
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-muted)' }}>
            Rien à afficher.
          </p>
        )}

        <div className="flex flex-col gap-4">
          {tab === 'orders' && shownOrders.map((o) => (
            <div key={o.id} style={box}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-text)' }}>
                    {o.name}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)' }}>
                    <a href={`tel:${o.phone}`} style={{ color: 'inherit' }}>{o.phone}</a> · {o.city}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-muted)' }}>
                    {o.address}
                  </p>
                </div>
                <div className="text-end" style={{ flex: 'none' }}>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-accent-text)' }}>
                    {price(o.total)}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                    {new Date(o.created_at).toLocaleString('fr-FR')}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: o.emailed ? 'var(--tb-text-muted)' : '#c0616f' }}>
                    {o.emailed ? 'e-mail envoyé' : 'e-mail non envoyé'} · {o.lang}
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
                {STATUSES.map((st) => (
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
                    {st}
                  </button>
                ))}

                <span style={{ flex: 1 }} />

                {confirmDel === o.id ? (
                  <>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: '#c0616f' }}>
                      Supprimer définitivement ?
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
                      Oui
                    </button>
                    <button onClick={() => setConfirmDel(null)} style={delBtn}>Non</button>
                  </>
                ) : (
                  <button
                    onClick={() => setConfirmDel(o.id)}
                    title="Supprimer cette commande"
                    style={{ ...delBtn, color: '#c0616f', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Trash2 size={13} /> Supprimer
                  </button>
                )}
              </div>
            </div>
          ))}

          {tab === 'baskets' && shownBaskets.map((b) => (
            <div key={b.visitor} style={box}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div style={{ minWidth: 0 }}>
                  {/* Qui a rempli ce panier. Le nom seul ne prouve rien - il
                      vient du navigateur - mais user_id, lui, est verifie
                      contre le compte connecte : c'est ce qui separe une
                      cliente d'une visiteuse qui a tape un prenom. */}
                  <p style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600,
                    color: b.customer ? 'var(--tb-text)' : 'var(--tb-text-muted)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {b.customer || 'Invitée'}
                    {b.customer && !b.user_id && (
                      <span style={{ fontWeight: 400, fontSize: '12px', color: 'var(--tb-text-muted)' }}>
                        {' · invitée'}
                      </span>
                    )}
                    {b.user_id && (
                      <span style={{ fontWeight: 400, fontSize: '12px', color: 'var(--tb-accent-text)' }}>
                        {' · compte'}
                      </span>
                    )}
                  </p>
                  <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                    {b.visitor.slice(0, 12)}…
                  </code>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: b.ordered ? 'var(--tb-text-muted)' : '#c0616f' }}>
                    {b.ordered ? 'a commandé' : 'panier abandonné'}
                  </p>
                </div>
                <div className="text-end" style={{ flex: 'none' }}>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-accent-text)' }}>
                    {price(b.total)}
                  </p>
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                    {new Date(b.updated_at).toLocaleString('fr-FR')}
                  </p>
                </div>
              </div>
              <Lines lines={b.lines} />

              <div className="flex items-center gap-2 mt-4">
                <span style={{ flex: 1 }} />
                {confirmDel === b.visitor ? (
                  <>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: '#c0616f' }}>
                      Supprimer définitivement ?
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
                      Oui
                    </button>
                    <button onClick={() => setConfirmDel(null)} style={delBtn}>Non</button>
                  </>
                ) : (
                  <button
                    onClick={() => setConfirmDel(b.visitor)}
                    title="Supprimer ce panier"
                    style={{ ...delBtn, color: '#c0616f', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Trash2 size={13} /> Supprimer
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
          Se déconnecter
        </button>
      </div>
    </main>
  );
}
