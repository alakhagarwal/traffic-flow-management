import { Link, useLocation } from 'react-router-dom'
import './Layout.css'

function Layout({ children }) {
  const location = useLocation()

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/benefits', label: 'Benefits' },
  ]

  return (
    <div className="app-layout">
      <header className="site-header">
        <Link to="/" className="header-brand">
          <span className="header-logo" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 12h3l2-6 2 12 2-6h3" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 17h18" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </span>
          <div>
            <span className="header-title">AI Traffic Flow Optimizer</span>
            <span className="header-tagline">Smart City System</span>
          </div>
        </Link>
        <nav className="header-nav">
          {navLinks.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`header-link ${location.pathname === path || (path === '/' && location.pathname === '/') ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="site-main">
        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-columns">
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/about">About System</Link></li>
              <li><Link to="/dashboard">Live Analysis</Link></li>
              <li><Link to="/benefits">Benefits</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>System Information</h4>
            <ul>
              <li>AI-Powered Traffic Management</li>
              <li>Real-time Monitoring</li>
              <li>LSTM Prediction Model</li>
              <li>Emergency Vehicle Detection</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Disclaimer</h4>
            <p>
              This system is a prototype developed for smart city traffic management. While efforts are made to maintain accuracy, this is intended for demonstration and government hackathon presentation purposes.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-brand">
            <span className="footer-logo-icon" aria-hidden="true">🌿</span>
            Smart Traffic AI System Hackathon Prototype
          </span>
          <span className="footer-copy">© {new Date().getFullYear()} Government Smart City Initiative - All Rights Reserved</span>
        </div>
      </footer>
    </div>
  )
}

export default Layout
