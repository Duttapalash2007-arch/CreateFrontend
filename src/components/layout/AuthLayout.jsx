import { Link } from 'react-router-dom'
import { BRAND_LOGO_URL } from '../../utils/constants'

export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <div className="auth-background" />
      <header className="auth-header">
        <Link to="/login" className="brand-mark">
          <img src={BRAND_LOGO_URL} alt="AI Health Report Generator logo" className="brand-mark__logo-image" />
          <span>
            <strong>AI Health Report Generator</strong>
            <small>Analyze your symptoms with AI</small>
          </span>
        </Link>

        <nav className="auth-links">
          <Link to="/login">Log In</Link>
          <Link to="/register">Register</Link>
          <Link to="/admin/login">Admin Log In</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
        </nav>
      </header>

      <main className="auth-main">
        {children}
      </main>
    </div>
  )
}
