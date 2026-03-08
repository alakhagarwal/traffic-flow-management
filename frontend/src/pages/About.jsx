import './About.css'

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>About App</h1>
        <p>Traffic Flow Optimization</p>
      </section>

      <section className="about-content">
        <div className="about-two-col">
          <div className="about-text">
            <span className="about-label">About App</span>
            <h2>Traffic Flow Optimization</h2>
            <div className="about-icons" aria-hidden="true">
              <span className="about-icon" title="Traffic light">🚦</span>
              <span className="about-icon" title="Police">👮</span>
              <span className="about-icon" title="Police car">🚔</span>
              <span className="about-icon" title="Stop sign">🛑</span>
            </div>
            <p className="about-desc">
              Our platform is designed to streamline traffic management and enhance the commuting experience for all. With advanced technologies like real-time data analysis and adaptive algorithms, we optimize signal timings to minimize congestion and reduce travel times. Our goal is to create a smarter, more efficient road network that benefits both drivers and communities alike.
            </p>
            <div className="about-cars" aria-hidden="true">
              <span>🚗</span>
              <span>🚕</span>
              <span>🚙</span>
            </div>
          </div>
          <div className="about-cards">
            <div className="about-card about-card-image">
              <div className="about-card-image-visual">
                <div className="about-road about-road-1" />
                <div className="about-road about-road-2" />
                <div className="about-road about-road-3" />
                <span className="about-road-car">🚗</span>
                <span className="about-road-car about-road-car-2">🚙</span>
              </div>
              <span className="about-card-caption">Highway interchange – traffic flow</span>
            </div>
            <div className="about-card about-card-graph">
              <span className="about-card-graph-title">BAR GRAPH</span>
              <div className="about-card-graph-bars">
                <div className="about-bar-wrap">
                  <div className="about-bar about-bar-pink" style={{ height: '55%' }} />
                  <span>32.6</span>
                </div>
                <div className="about-bar-wrap">
                  <div className="about-bar about-bar-purple" style={{ height: '100%' }} />
                  <span>43.3</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-mission">
        <h2>Our Mission</h2>
        <p>
          We are committed to revolutionizing urban mobility by leveraging cutting-edge technology to create intelligent traffic management systems. Our mission is to reduce congestion, minimize environmental impact, and improve the quality of life for communities worldwide through data-driven traffic optimization solutions.
        </p>
        <span className="about-mission-icon" aria-hidden="true">🚦</span>
      </section>
    </div>
  )
}

export default About
