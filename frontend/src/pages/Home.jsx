import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  const [carouselIndex, setCarouselIndex] = useState(0)

  return (
    <div className="home-page">
      <section className="home-hero-section">
        <div className="home-hero-inner">
          <div className="home-hero-content">
            <div className="home-hero-gradient">
              <h1>Navigate with Ease</h1>
              <p className="home-hero-sub">Traffic Managed with Precision</p>
              <p className="home-hero-desc">
                Seamless integration of navigation and traffic control, facilitated by our innovative system. By optimizing signal timings, we aimed to significantly reduce wait times at intersections, thereby alleviating congestion and creating a more fluid traffic experience. The ultimate result was not just smoother rides, but also a reduction in stress for drivers and an overall increase in commuter satisfaction.
              </p>
              <Link to="/about" className="home-cta home-cta-read">Read More</Link>
            </div>
            <div className="home-hero-wave" aria-hidden="true" />
          </div>
          <div className="home-hero-gallery">
            <button
              type="button"
              className="home-carousel-btn"
              onClick={() => setCarouselIndex((i) => (i === 0 ? 1 : i - 1))}
              aria-label="Previous"
            >
              ‹
            </button>
            <div className="home-carousel">
              <div className={`home-carousel-item ${carouselIndex === 0 ? 'active' : ''}`}>
                <div className="home-carousel-illustration home-carousel-intersection">
                  <div className="road road-h" />
                  <div className="road road-v" />
                  <span className="car-icon car-1">🚗</span>
                  <span className="car-icon car-2">🚙</span>
                  <span className="car-icon car-3">🚕</span>
                  <span className="traffic-light-icon">🚦</span>
                </div>
                <span className="home-carousel-label">Smart intersection flow</span>
              </div>
              <div className={`home-carousel-item ${carouselIndex === 1 ? 'active' : ''}`}>
                <div className="home-carousel-illustration home-carousel-sign">
                  <span className="sign-shape">◇</span>
                  <span className="sign-symbol">🚦</span>
                </div>
                <span className="home-carousel-label">Signal-aware routing</span>
              </div>
            </div>
            <button
              type="button"
              className="home-carousel-btn"
              onClick={() => setCarouselIndex((i) => (i === 1 ? 0 : i + 1))}
              aria-label="Next"
            >
              ›
            </button>
          </div>
        </div>
      </section>

      <section className="home-steps">
        <h2 className="home-steps-title">3 Easy Steps</h2>
        <div className="home-steps-grid">
          <div className="home-step-card">
            <div className="home-step-icon" aria-hidden="true">@</div>
            <h3>Login</h3>
            <p>To access our exclusive features and services, please login using your credentials below. If you don&apos;t have an account yet, you can easily sign up.</p>
          </div>
          <div className="home-step-card">
            <div className="home-step-icon" aria-hidden="true">✓</div>
            <h3>Access The Features</h3>
            <p>Now, let&apos;s dive into our platform. Explore our array of features designed to cater to your needs.</p>
          </div>
          <div className="home-step-card">
            <div className="home-step-icon" aria-hidden="true">∑</div>
            <h3>Outcomes</h3>
            <p>From insightful data analysis to meaningful connections, our platform is geared towards empowering you with valuable outcomes.</p>
          </div>
        </div>
      </section>

      <section className="home-cta-section">
        <h2>Ready to Optimize Your Traffic Flow?</h2>
        <p>Join thousands of cities and communities already benefiting from our platform.</p>
        <Link to="/dashboard" className="home-cta home-cta-primary">Get Started Today</Link>
      </section>
    </div>
  )
}

export default Home
