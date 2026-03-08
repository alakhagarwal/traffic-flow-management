import './Benefits.css'

const BENEFIT_ITEMS = [
  'Reduce waiting times at intersections.',
  'Minimize carbon footprint through efficient traffic management.',
  'Optimize traffic flow for smoother commuting experiences.',
  'Alleviate congestion at junctions for improved road safety.',
  'User-friendly interface for easy system access.',
  'Secure and reliable data handling for smart city operations.',
]

const IMPACT_STATS = [
  { value: '35%', label: 'Reduced Wait Times' },
  { value: '50%', label: 'Lower Emissions' },
  { value: '80%', label: 'User Satisfaction' },
  { value: '100+', label: 'Cities Served' },
]

const BENEFIT_CARDS = [
  { title: 'Traffic Congestion', icon: '🚗' },
  { title: 'User Interface', icon: '📱' },
  { title: 'Traffic Flow', icon: '🚦' },
  { title: 'Secure Storage', icon: '📁' },
]

function Benefits() {
  return (
    <div className="benefits-page">
      <section className="benefits-hero">
        <h1>Benefits</h1>
      </section>

      <section className="benefits-main">
        <div className="benefits-two-col">
          <div className="benefits-text">
            <span className="benefits-label">Benefits</span>
            <h2>How does our platform contribute to environmental sustainability?</h2>
            <p>
              Our platform excels in reducing waiting times, minimizing carbon footprint, optimizing traffic flow, and alleviating congestion at junctions. Through intelligent signal timing and adaptive algorithms, we ensure smoother traffic flow, resulting in a cleaner, more efficient, and safer commuting experience for all.
            </p>
            <ul className="benefits-checklist">
              {BENEFIT_ITEMS.map((item, i) => (
                <li key={i}>
                  <span className="benefits-check" aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="benefits-grid">
            {BENEFIT_CARDS.map((card, i) => (
              <div key={i} className="benefits-card">
                <div className="benefits-card-visual">
                  <span className="benefits-card-icon" aria-hidden="true">{card.icon}</span>
                  <div className="benefits-card-pattern" />
                </div>
                <span className="benefits-card-caption">{card.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="benefits-impact">
        <h2>Impact by Numbers</h2>
        <div className="benefits-impact-grid">
          {IMPACT_STATS.map((stat, i) => (
            <div key={i} className="benefits-impact-item">
              <span className="benefits-impact-value">{stat.value}</span>
              <span className="benefits-impact-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="benefits-env">
        <span className="benefits-env-icon" aria-hidden="true">🌱</span>
        <h2>Environmental Sustainability</h2>
        <p>
          By optimizing traffic flow and reducing idle times at intersections, our platform significantly decreases vehicle emissions and fuel consumption. This contributes to cleaner air, reduced carbon footprint, and a healthier environment for future generations.
        </p>
      </section>
    </div>
  )
}

export default Benefits
