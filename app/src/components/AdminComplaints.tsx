import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { RefreshCw, Trash2, Send, StickyNote } from 'lucide-react';
import {
  listComplaints, answerComplaint, setComplaintStatus, setComplaintNote,
  markComplaintRead, deleteComplaint, type AdminComplaint,
} from '../lib/complaints';

/* The complaints desk. Every row here comes straight from the tables, which
 * only answer an address listed in public.admins - see supabase/complaints.sql.
 *
 * Written in English: one person reads this page. */

type Status = AdminComplaint['status'];

const STATUS: [Status, string][] = [
  ['open', 'Open'],
  ['in_progress', 'In progress'],
  ['resolved', 'Resolved'],
];

const card: CSSProperties = {
  backgroundColor: 'var(--tb-surface)',
  border: '1px solid var(--tb-border)',
  borderRadius: '16px',
  padding: '18px',
};

const pill: CSSProperties = {
  padding: '6px 12px', borderRadius: '999px', cursor: 'pointer',
  border: '1px solid var(--tb-border)', backgroundColor: 'transparent',
  color: 'var(--tb-text-muted)',
  fontFamily: "'Inter', sans-serif", fontSize: '11.5px',
};

const field: CSSProperties = {
  width: '100%', padding: '11px 13px', borderRadius: '10px',
  border: '1px solid var(--tb-border)', backgroundColor: 'var(--tb-bg)',
  color: 'var(--tb-text)', fontFamily: "'Inter', sans-serif", fontSize: '14px',
  outline: 'none', resize: 'vertical',
};

export default function AdminComplaints({ search }: { search: string }) {
  const [rows, setRows] = useState<AdminComplaint[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'absent'>('loading');
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [note, setNote] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    const got = await listComplaints();
    /* null = the tables are not there yet: the SQL script was never run. */
    if (got === null) { setState('absent'); return; }
    setRows(got);
    setNote(Object.fromEntries(got.map((r) => [r.id, r.shop_note])));
    setState('ok');
  }, []);

  useEffect(() => { void load(); }, [load]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.ref, r.name, r.contact, r.subject, r.order_ref, ...r.messages.map((m) => m.body)]
        .join(' ').toLowerCase().includes(q));
  }, [rows, search]);

  const send = async (r: AdminComplaint) => {
    const body = (draft[r.id] ?? '').trim();
    if (!body) return;
    setBusy(r.id);
    const ok = await answerComplaint(r.id, body);
    setBusy(null);
    if (!ok) return;
    setDraft((d) => ({ ...d, [r.id]: '' }));
    void load();
  };

  if (state === 'absent') {
    return (
      <div style={card}>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', lineHeight: 1.7, color: 'var(--tb-text-secondary)' }}>
          The complaints desk is not installed yet. In Supabase: SQL&nbsp;Editor →
          New&nbsp;query → paste{' '}
          <code style={{ color: 'var(--tb-accent-text)' }}>supabase/complaints.sql</code>, Run,
          then do the same with{' '}
          <code style={{ color: 'var(--tb-accent-text)' }}>supabase/complaints-storage.sql</code>.
        </p>
      </div>
    );
  }

  if (state === 'loading') {
    return (
      <div className="flex justify-center py-10">
        <RefreshCw size={20} className="animate-spin" style={{ color: 'var(--tb-text-muted)' }} />
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text-muted)' }}>
        Nothing to show.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {shown.map((r) => (
        <div
          key={r.id}
          style={{
            ...card,
            borderColor: r.shop_unread ? 'var(--tb-accent-text)' : 'var(--tb-border)',
          }}
        >
          {/* ------------------------------------------------------ who */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div style={{ minWidth: 0 }}>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '15px', fontWeight: 600, color: 'var(--tb-text)' }}>
                {r.name}
                {r.user_id && (
                  <span style={{ fontWeight: 400, fontSize: '12px', color: 'var(--tb-accent-text)' }}>
                    {' · account'}
                  </span>
                )}
                {r.shop_unread && (
                  <span style={{
                    marginInlineStart: '8px', fontSize: '10.5px', fontWeight: 500,
                    backgroundColor: 'var(--tb-accent-text)', color: 'var(--tb-bg)',
                    borderRadius: '999px', padding: '2px 8px', letterSpacing: '0.06em',
                  }}>
                    NEW
                  </span>
                )}
              </p>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-secondary)' }}>
                <code style={{ fontFamily: 'ui-monospace, monospace', color: 'var(--tb-accent-text)' }}>{r.ref}</code>
                {r.contact && <> · {r.contact}</>}
              </p>
              {r.order_ref && (
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-muted)' }}>
                  order {r.order_ref}
                </p>
              )}
            </div>
            <div className="text-end" style={{ flex: 'none' }}>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text)' }}>
                {r.subject || '—'}
              </p>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: 'var(--tb-text-muted)' }}>
                {new Date(r.updated_at).toLocaleString('en-GB')} · {r.lang}
              </p>
            </div>
          </div>

          {/* ---------------------------------------------------- thread */}
          <div className="flex flex-col gap-2 mb-3">
            {r.messages.map((m) => {
              const shop = m.author === 'shop';
              return (
                <div
                  key={m.id}
                  style={{
                    border: '1px solid var(--tb-border)', borderRadius: '12px', padding: '11px 13px',
                    backgroundColor: 'var(--tb-bg)',
                    marginInlineStart: shop ? '26px' : 0,
                    marginInlineEnd: shop ? 0 : '26px',
                  }}
                >
                  <p style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '10.5px', letterSpacing: '0.08em',
                    textTransform: 'uppercase', marginBottom: '5px',
                    color: shop ? 'var(--tb-accent-text)' : 'var(--tb-text-muted)',
                  }}>
                    {shop ? 'You' : r.name} · {new Date(m.created_at).toLocaleString('en-GB')}
                  </p>
                  <p style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '14px', color: 'var(--tb-text)',
                    lineHeight: 1.65, whiteSpace: 'pre-wrap',
                  }}>
                    {m.body}
                  </p>
                  {m.images?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {m.images.map((src) => (
                        <a key={src} href={src} target="_blank" rel="noreferrer">
                          <img
                            src={src}
                            alt=""
                            loading="lazy"
                            style={{
                              width: '86px', height: '86px', objectFit: 'cover',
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

          {/* ----------------------------------------------------- reply */}
          <div className="flex gap-2 items-end mb-3">
            <textarea
              value={draft[r.id] ?? ''}
              onChange={(e) => setDraft((d) => ({ ...d, [r.id]: e.target.value.slice(0, 2000) }))}
              rows={2}
              placeholder="Your answer — she reads it on her tracking link"
              style={field}
            />
            <button
              onClick={() => { void send(r); }}
              disabled={busy === r.id || !(draft[r.id] ?? '').trim()}
              aria-label="Send the answer"
              style={{
                ...pill, padding: '11px 14px', backgroundColor: 'var(--tb-text)',
                color: 'var(--tb-bg)', borderColor: 'var(--tb-text)', flex: 'none',
                opacity: busy === r.id || !(draft[r.id] ?? '').trim() ? 0.5 : 1,
              }}
            >
              <Send size={14} />
            </button>
          </div>

          {/* ------------------------------------------- note for yourself */}
          {noteOpen === r.id ? (
            <div className="mb-3">
              <textarea
                value={note[r.id] ?? ''}
                onChange={(e) => setNote((n) => ({ ...n, [r.id]: e.target.value.slice(0, 1000) }))}
                onBlur={() => { void setComplaintNote(r.id, note[r.id] ?? ''); }}
                rows={2}
                placeholder="Private note — she never sees this"
                style={{ ...field, fontSize: '13px' }}
              />
            </div>
          ) : (
            r.shop_note && (
              <p style={{
                fontFamily: "'Inter', sans-serif", fontSize: '12.5px', fontStyle: 'italic',
                color: 'var(--tb-text-muted)', marginBottom: '10px',
              }}>
                {r.shop_note}
              </p>
            )
          )}

          {/* ---------------------------------------------------- actions */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUS.map(([value, text]) => (
              <button
                key={value}
                onClick={async () => {
                  if (await setComplaintStatus(r.id, value)) {
                    setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: value } : x)));
                  }
                }}
                style={{
                  ...pill,
                  backgroundColor: r.status === value ? 'var(--tb-text)' : 'transparent',
                  color: r.status === value ? 'var(--tb-bg)' : 'var(--tb-text-muted)',
                }}
              >
                {text}
              </button>
            ))}

            <button
              onClick={() => setNoteOpen(noteOpen === r.id ? null : r.id)}
              style={{ ...pill, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <StickyNote size={13} /> Note
            </button>

            {r.shop_unread && (
              <button
                onClick={async () => {
                  await markComplaintRead(r.id);
                  setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, shop_unread: false } : x)));
                }}
                style={pill}
              >
                Mark read
              </button>
            )}

            <span style={{ flex: 1 }} />

            {confirmDel === r.id ? (
              <>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '11.5px', color: '#c0616f' }}>
                  Delete for good?
                </span>
                <button
                  onClick={async () => {
                    if (await deleteComplaint(r.id, r.messages.flatMap((m) => m.images || []))) {
                      setRows((prev) => prev.filter((x) => x.id !== r.id));
                    }
                    setConfirmDel(null);
                  }}
                  style={{ ...pill, backgroundColor: '#c0616f', color: '#fff', borderColor: '#c0616f' }}
                >
                  Yes
                </button>
                <button onClick={() => setConfirmDel(null)} style={pill}>No</button>
              </>
            ) : (
              <button
                onClick={() => setConfirmDel(r.id)}
                title="Delete this complaint"
                style={{ ...pill, color: '#c0616f', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <Trash2 size={13} /> Delete
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
