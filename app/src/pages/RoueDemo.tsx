import LuckyWheel, { PRIZES } from '../components/LuckyWheel';

/* Preview route for the wheel. Not linked from anywhere on purpose: it is
   here so the shop can look at it and decide where it belongs. Replay is on,
   so it can be spun as many times as needed. */
export default function RoueDemo() {
  const total = PRIZES.reduce((s, p) => s + p.weight, 0);

  return (
    <main
      className="min-h-screen px-5 py-20"
      style={{ backgroundColor: 'var(--tb-bg)' }}
    >
      <div className="max-w-xl mx-auto">
        <LuckyWheel allowReplay />

        <div
          className="mt-14"
          style={{
            backgroundColor: 'var(--tb-surface)',
            border: '1px solid var(--tb-border)',
            borderRadius: '18px',
            padding: '22px',
          }}
        >
          <p
            style={{
              fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 500,
              letterSpacing: '0.14em', textTransform: 'uppercase',
              color: 'var(--tb-text-muted)', marginBottom: '12px',
            }}
          >
            Probabilités (aperçu, non visible par les clientes)
          </p>
          {PRIZES.map((p, i) => (
            <div
              key={p.id + i}
              className="flex justify-between py-1.5"
              style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px' }}
            >
              <span style={{ color: 'var(--tb-text)' }}>{p.label.fr}</span>
              <span style={{ color: 'var(--tb-text-secondary)' }}>
                {((p.weight / total) * 100).toFixed(1)} %
              </span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
