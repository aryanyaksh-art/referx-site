import './sections.css'

// ReferX has no public usage numbers yet, so these are product facts, not metrics.
const STATS = [
  { value: '1 link', label: 'One personal link you can share anywhere, for every friend you invite.' },
  { value: '3 steps', label: 'Create your link, share it, and earn when friends join.' },
]

export function Stats() {
  return (
    <section className="v2s-section" aria-labelledby="v2s-stats-h">
      <div className="v2s-wrap">
        <h2 id="v2s-stats-h" className="v2s-h2">
          Referrals, made <span className="rx-script">simple</span>
        </h2>
        <div className="v2s-stats">
          {STATS.map((s) => (
            <div className="v2s-stat" key={s.value}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
