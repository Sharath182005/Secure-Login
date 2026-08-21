import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="landing-shell">
      <div className="hero-card">
        <span className="eyebrow">Secure Access</span>
        <h1>Secure Login App</h1>
        <p>
          Protect your account with secure session-based authentication, layered validation,
          and modern account security controls.
        </p>
        <div className="hero-actions">
          <Link to="/login" className="primary-btn">Login</Link>
          <Link to="/register" className="secondary-btn">Register</Link>
        </div>
      </div>
    </div>
  );
}
