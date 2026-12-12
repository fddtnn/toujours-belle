import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Globe, Monitor, Share2, FileText, RefreshCw } from 'lucide-react';
import { visitOverview, visitBreakdown, type Overview, type Breakdown, type Slice } from '../lib/shopDb';

/* The shop's audience: how many people came, from where, on what, and by
 * which road. The figures come from two SQL functions that return totals
 * only, and only to an address listed in public.admins
 * (see supabase/visits.sql).
 *
 * Written in English: one person reads this page. */

type Key = 'today' | 'yesterday' | 'd7' | 'd30' | 'd90' | 'all';

const PERIODS: { k: Key; label: string; days: number | null }[] = [
  { k: 'today', label: 'Today', days: 0 },
  { k: 'yesterday', label: 'Yesterday', days: -1 },
  { k: 'd7', label: '7 days', days: 7 },
  { k: 'd30', label: '30 days', days: 30 },
  { k: 'd90', label: '90 days', days: 90 },
  { k: 'all', label: 'All time', days: null },
];

/* The country's name in the language of the page, and its flag, with no
   table to keep up to date: both follow from the two-letter code. */
const names = (() => {
  try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch { return null; }
})();

function countryLabel(code: string): string {
  if (!code) return 'Unknown';
  try { return names?.of(code) ?? code; } catch { return code; }
}

function flag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return '';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

const card: CSSProperties = {
  backgroundColor: 'var(--tb-surface)',
  border: '1px solid var(--tb-border)',
  borderRadius: '14px',
  padding: '14px 15px',
};

const num: CSSProperties = {
  fontFamily: "'Playfair Display', serif",
  fontSize: 'clamp(1.5rem, 5vw, 1.9rem)',
  lineHeight: 1.1,
  color: 'var(--tb-text)',
};

const capt: CSSProperties = {
  fontFamily: "'Inter', sans-serif", fontSize: '11px',
  letterSpacing: '0.09em', textTransform: 'uppercase',
  color: 'var(--tb-text-muted)',
};

/* -------------------------------------------------------------- a column */

function Rows({ title, icon: Icon, rows, label, empty }: {
  title: string;
  icon: typeof Globe;
  rows: Slice[];
  label?: (key: string) => string;
  empty: string;
}) {
  const total = rows.reduce((s, r) => s + r.visits, 0);
  return (
    <section style={card}>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={15} style={{ color: 'var(--tb-accent-text)', flex: 'none' }} aria-hidden />
        <h3 style={{ ...capt, letterSpacing: '0.08em', color: 'var(--tb-text-secondary)' }}>{title}</h3>
      </div>

      {rows.length === 0 ? (
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: 'var(--tb-text-muted)' }}>
          {empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {rows.map((r) => {
            const pct = total ? Math.round((r.visits / total) * 100) : 0;
            return (
              <li key={r.key || '—'}>
                <div className="flex items-baseline justify-between gap-3">
                  <span style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '13.5px',
                    color: 'var(--tb-text)', minWidth: 0, overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {label ? label(r.key) : (r.key || 'Unknown')}
                  </span>
                  <span style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '12.5px',
                    color: 'var(--tb-text-secondary)', flex: 'none',
                  }}>
                    {r.visits} <span style={{ color: 'var(--tb-text-muted)' }}>· {pct}%</span>
                  </span>
                </div>
                {/* each row's share, readable without reading the figures */}
                <div style={{
                  marginTop: '5px', height: '4px', borderRadius: '999px',
                  backgroundColor: 'var(--tb-border)', overflow: 'hidden',
                }}>
                  <div style={{
                    width: `${Math.max(pct, 2)}%`, height: '100%',
                    backgroundColor: 'var(--tb-accent-text)', opacity: 0.75,
                    borderRadius: '999px',
                  }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------ the bars at the foot */

function Daily({ rows }: { rows: Slice[] }) {
  if (rows.length < 2) return null;
  const max = Math.max(...rows.map((r) => r.visits), 1);
  const shown = rows.slice(-60);
  return (
    <section style={{ ...card, paddingBottom: '11px' }}>
      <h3 style={{ ...capt, letterSpacing: '0.08em', color: 'var(--tb-text-secondary)', marginBottom: '12px' }}>
        Visits per day
      </h3>
      <div className="flex items-end gap-[3px]" style={{ height: '66px' }}>
        {shown.map((r) => (
          <div
            key={r.key}
            title={`${r.key} · ${r.visits} visit${r.visits > 1 ? 's' : ''}`}
            style={{
              flex: 1, minWidth: '2px',
              height: `${Math.max((r.visits / max) * 100, 3)}%`,
              backgroundColor: 'var(--tb-accent-text)', opacity: 0.7,
              borderRadius: '3px 3px 1px 1px',
            }}
          />
        ))}
      </div>
      <div className="flex justify-between mt-2">
        <span style={{ ...capt, fontSize: '10.5px' }}>{shown[0]?.key}</span>
        <span style={{ ...capt, fontSize: '10.5px' }}>{shown[shown.length - 1]?.key}</span>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- the page */

export default function AdminStats() {
  const [over, setOver] = useState<Overview | null>(null);
  const [brk, setBrk] = useState<Breakdown | null>(null);
  const [sel, setSel] = useState<Key>('d30');
  const [state, setState] = useState<'loading' | 'ok' | 'absent'>('loading');

  const days = useMemo(() => PERIODS.find((p) => p.k === sel)?.days ?? null, [sel]);

  const load = useCallback(async () => {
    setState('loading');
    const [o, b] = await Promise.all([visitOverview(), visitBreakdown(days)]);
    /* null = the function does not exist yet: the SQL script was never
       run. A counter at zero, on the other hand, is a valid answer. */
    if (o === null || b === null) { setState('absent'); return; }
    setOver(o); setBrk(b); setState('ok');
  }, [days]);

  useEffect(() => { void load(); }, [load]);

  if (state === 'absent') {
    return (
      <div style={card}>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', lineHeight: 1.7, color: 'var(--tb-text-secondary)' }}>
          The visit counter is not installed yet. In Supabase:
          SQL&nbsp;Editor → New&nbsp;query → paste the contents of{' '}
          <code style={{ color: 'var(--tb-accent-text)' }}>supabase/visits.sql</code> → Run.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* the six periods, all in view at once */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {PERIODS.map((p) => {
          const v = over?.[p.k];
          const on = sel === p.k;
          return (
            <button
              key={p.k}
              onClick={() => setSel(p.k)}
              className="text-left cursor-pointer transition-colors duration-200"
              style={{
                ...card,
                borderColor: on ? 'var(--tb-accent-text)' : 'var(--tb-border)',
                backgroundColor: on ? 'var(--tb-bg)' : 'var(--tb-surface)',
              }}
              aria-pressed={on}
            >
              <p style={capt}>{p.label}</p>
              <p style={{ ...num, marginTop: '6px' }}>
                {state === 'loading' ? '—' : (v?.visits ?? 0)}
              </p>
              <p style={{
                fontFamily: "'Inter', sans-serif", fontSize: '12px',
                color: 'var(--tb-text-muted)', marginTop: '2px',
              }}>
                {state === 'loading' ? ' ' : `${v?.visitors ?? 0} visitor${(v?.visitors ?? 0) > 1 ? 's' : ''}`}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-muted)' }}>
          Breakdown: {PERIODS.find((p) => p.k === sel)?.label.toLowerCase()}
        </p>
        <button
          onClick={() => { void load(); }}
          className="flex items-center gap-2 cursor-pointer"
          style={{
            padding: '7px 13px', borderRadius: '999px',
            border: '1px solid var(--tb-border)', backgroundColor: 'transparent',
            color: 'var(--tb-text-secondary)',
            fontFamily: "'Inter', sans-serif", fontSize: '12px',
          }}
        >
          <RefreshCw size={13} aria-hidden />Refresh
        </button>
      </div>

      <Daily rows={brk?.daily ?? []} />

      <div className="grid sm:grid-cols-2 gap-4">
        <Rows
          title="Countries"
          icon={Globe}
          rows={brk?.countries ?? []}
          label={(c) => `${flag(c)} ${countryLabel(c)}`.trim()}
          empty="No visits in this period."
        />
        <Rows
          title="Device"
          icon={Monitor}
          rows={brk?.os ?? []}
          empty="No visits in this period."
        />
        <Rows
          title="Came from"
          icon={Share2}
          rows={brk?.sources ?? []}
          empty="No visits in this period."
        />
        <Rows
          title="Landing pages"
          icon={FileText}
          rows={brk?.pages ?? []}
          label={(p) => (p === '#/' ? 'Home' : p.replace(/^#/, ''))}
          empty="No visits in this period."
        />
      </div>

      <p style={{
        fontFamily: "'Inter', sans-serif", fontSize: '11.5px', lineHeight: 1.7,
        color: 'var(--tb-text-muted)',
      }}>
        One visit = one session; a new one after 30 minutes of inactivity.
        The country comes from an IP lookup the visitor's own browser makes
        once a month: only the country code is kept, never the address
        itself. The page
        <span style={{ whiteSpace: 'pre' }}> /admin </span>
        is not counted.
      </p>
    </div>
  );
}
