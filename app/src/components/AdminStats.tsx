import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Globe, Monitor, Share2, FileText, RefreshCw } from 'lucide-react';
import { visitOverview, visitBreakdown, type Overview, type Breakdown, type Slice } from '../lib/shopDb';

/* L'audience de la boutique : combien de personnes sont venues, d'où, sur
 * quoi, et par quel chemin. Les chiffres viennent de deux fonctions SQL qui
 * ne rendent que des totaux, et seulement à une adresse inscrite dans
 * public.admins (voir supabase/visits.sql).
 *
 * Écrit en français : une seule personne lit cette page. */

type Key = 'today' | 'yesterday' | 'd7' | 'd30' | 'd90' | 'all';

const PERIODS: { k: Key; label: string; days: number | null }[] = [
  { k: 'today', label: "Aujourd'hui", days: 0 },
  { k: 'yesterday', label: 'Hier', days: -1 },
  { k: 'd7', label: '7 jours', days: 7 },
  { k: 'd30', label: '30 jours', days: 30 },
  { k: 'd90', label: '90 jours', days: 90 },
  { k: 'all', label: 'Tout', days: null },
];

/* Le nom du pays dans la langue de la page, et son drapeau, sans table à
   tenir à jour : les deux se déduisent du code à deux lettres. */
const names = (() => {
  try { return new Intl.DisplayNames(['fr'], { type: 'region' }); } catch { return null; }
})();

function countryLabel(code: string): string {
  if (!code) return 'Inconnu';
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

/* ------------------------------------------------------------ une colonne */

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
                    {label ? label(r.key) : (r.key || 'Inconnu')}
                  </span>
                  <span style={{
                    fontFamily: "'Inter', sans-serif", fontSize: '12.5px',
                    color: 'var(--tb-text-secondary)', flex: 'none',
                  }}>
                    {r.visits} <span style={{ color: 'var(--tb-text-muted)' }}>· {pct}%</span>
                  </span>
                </div>
                {/* la part de chaque ligne, lisible sans lire les chiffres */}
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

/* ------------------------------------------------------- la courbe du bas */

function Daily({ rows }: { rows: Slice[] }) {
  if (rows.length < 2) return null;
  const max = Math.max(...rows.map((r) => r.visits), 1);
  const shown = rows.slice(-60);
  return (
    <section style={{ ...card, paddingBottom: '11px' }}>
      <h3 style={{ ...capt, letterSpacing: '0.08em', color: 'var(--tb-text-secondary)', marginBottom: '12px' }}>
        Visites par jour
      </h3>
      <div className="flex items-end gap-[3px]" style={{ height: '66px' }}>
        {shown.map((r) => (
          <div
            key={r.key}
            title={`${r.key} · ${r.visits} visite${r.visits > 1 ? 's' : ''}`}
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

/* --------------------------------------------------------------- la page */

export default function AdminStats() {
  const [over, setOver] = useState<Overview | null>(null);
  const [brk, setBrk] = useState<Breakdown | null>(null);
  const [sel, setSel] = useState<Key>('d30');
  const [state, setState] = useState<'loading' | 'ok' | 'absent'>('loading');

  const days = useMemo(() => PERIODS.find((p) => p.k === sel)?.days ?? null, [sel]);

  const load = useCallback(async () => {
    setState('loading');
    const [o, b] = await Promise.all([visitOverview(), visitBreakdown(days)]);
    /* null = la fonction n'existe pas encore : le script SQL n'a pas été
       passé. Un compteur à zéro, lui, est une réponse valable. */
    if (o === null || b === null) { setState('absent'); return; }
    setOver(o); setBrk(b); setState('ok');
  }, [days]);

  useEffect(() => { void load(); }, [load]);

  if (state === 'absent') {
    return (
      <div style={card}>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '14px', lineHeight: 1.7, color: 'var(--tb-text-secondary)' }}>
          Le compteur de visites n'est pas encore installé. Dans Supabase :
          SQL&nbsp;Editor → New&nbsp;query → coller le contenu de{' '}
          <code style={{ color: 'var(--tb-accent-text)' }}>supabase/visits.sql</code> → Run.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* les six périodes, toutes visibles d'un coup */}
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
                {state === 'loading' ? ' ' : `${v?.visitors ?? 0} visiteur${(v?.visitors ?? 0) > 1 ? 's' : ''}`}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '12.5px', color: 'var(--tb-text-muted)' }}>
          Répartition : {PERIODS.find((p) => p.k === sel)?.label.toLowerCase()}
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
          <RefreshCw size={13} aria-hidden />Actualiser
        </button>
      </div>

      <Daily rows={brk?.daily ?? []} />

      <div className="grid sm:grid-cols-2 gap-4">
        <Rows
          title="Pays"
          icon={Globe}
          rows={brk?.countries ?? []}
          label={(c) => `${flag(c)} ${countryLabel(c)}`.trim()}
          empty="Aucune visite sur cette période."
        />
        <Rows
          title="Appareil"
          icon={Monitor}
          rows={brk?.os ?? []}
          empty="Aucune visite sur cette période."
        />
        <Rows
          title="Provenance"
          icon={Share2}
          rows={brk?.sources ?? []}
          empty="Aucune visite sur cette période."
        />
        <Rows
          title="Pages d'arrivée"
          icon={FileText}
          rows={brk?.pages ?? []}
          label={(p) => (p === '#/' ? 'Accueil' : p.replace(/^#/, ''))}
          empty="Aucune visite sur cette période."
        />
      </div>

      <p style={{
        fontFamily: "'Inter', sans-serif", fontSize: '11.5px', lineHeight: 1.7,
        color: 'var(--tb-text-muted)',
      }}>
        Une visite = une session ; une nouvelle après 30 minutes d'inactivité.
        Le pays vient d'une recherche sur l'adresse IP, faite par le navigateur
        de la visiteuse une fois par mois : seul le code du pays est conservé,
        jamais l'adresse elle-même. La page
        <span style={{ whiteSpace: 'pre' }}> /admin </span>
        n'est pas comptée.
      </p>
    </div>
  );
}
