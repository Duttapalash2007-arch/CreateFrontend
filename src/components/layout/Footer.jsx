import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <h3>AI Health Report Generator</h3>
          <p>
            Guided symptom analysis, AI-assisted insights, and report downloads for a smoother
            health screening journey.
          </p>
          <span className="footer-note">Smarter screening, clearer next steps, cleaner history.</span>
        </div>
        <div className="footer-links">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/history">History</Link>
          <a href="#video">Video Section</a>
          <a href="#gallery">Card Stack</a>
        </div>
        <div className="footer-support">
          <h4>Support</h4>
          <a href="mailto:support@aihealth.local">support@aihealth.local</a>
          <a href="tel:+910000000000">+91 00000 00000</a>
          <span>Mon-Sat, 9:00 AM to 6:00 PM</span>
        </div>
      </div>
    </footer>
  )
}
