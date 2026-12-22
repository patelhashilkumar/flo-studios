import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import FloLogo from './FloLogo'
import FooterWave from './FooterWave'
import './Footer.css'

export default function Footer({ dark: explicitDark }) {
  const location = useLocation()
  const isDark = explicitDark !== undefined ? explicitDark : location.pathname === '/latest'
  const [email, setEmail] = useState('')
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState('idle')

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    // Only bots fill the hidden field, so accept quietly and store nothing
    if (trap) {
      setStatus('done')
      return
    }
    setStatus('sending')
    try {
      const { subscribeToNewsletter } = await import('../services/supabaseService')
      await subscribeToNewsletter(email)
      setEmail('')
      setStatus('done')
    } catch (error) {
      console.error('Newsletter sign-up failed:', error)
      setStatus('error')
    }
  }

  return (
    <footer className={`footer ${isDark ? 'footer--dark' : ''}`} id="site-footer">
      {/* ── Flo Wave Ribbons Header ── */}
      <FooterWave dark={isDark} />

      {/* ── Full-Bleed Grounded Liquid Glass Footer ── */}
      <div className="liquid-glass-footer-rim">
        <div className="liquid-glass-footer-body">
          <div className="lg-footer__inner">
            {/* Top Grid */}
            <div className="lg-footer__top-grid">
              {/* Brand & Newsletter Column */}
              <div className="lg-footer__brand-col">
              <Link to="/" className="lg-footer__brand" aria-label="Flo Studios Home">
                <FloLogo className="lg-footer__brand-icon" height="28px" color="#0e0e12" />
                <span className="lg-footer__brand-text">FLO STUDIOS</span>
              </Link>

              <p className="lg-footer__tagline">
                A technology and creative studio engineering digital products, AI systems, brand identities, and motion.
              </p>

              {/* Glass Newsletter Subscribe */}
              <form className="lg-footer__newsletter" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  aria-label="Email address"
                  className="lg-footer__input"
                  placeholder="Enter your email..."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (status !== 'sending') setStatus('idle')
                  }}
                  autoComplete="email"
                  maxLength={254}
                  required
                />
                <input
                  type="text"
                  name="company_website"
                  className="lg-footer__trap"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <button type="submit" className="lg-footer__submit-btn" disabled={status === 'sending'}>
                  {{ idle: 'Subscribe →', sending: 'Sending…', done: 'Subscribed ✓', error: 'Try again' }[status]}
                </button>
              </form>
              <p className="lg-footer__form-note" role="status">
                {status === 'done' && 'Thanks, you’re on the list.'}
                {status === 'error' && 'That didn’t go through. Please try again in a moment.'}
                {(status === 'idle' || status === 'sending') && (
                  <>Occasional articles, no spam. See our <Link to="/privacy">privacy policy</Link>.</>
                )}
              </p>
            </div>

            {/* Column 1: Navigate */}
            <div className="lg-footer__col">
              <div className="lg-footer__col-title">Navigate</div>
              <div className="lg-footer__nav-list">
                <Link to="/work" className="lg-footer__link">Work</Link>
                <Link to="/services" className="lg-footer__link">Services</Link>
                <Link to="/about" className="lg-footer__link">About</Link>
                <Link to="/latest" className="lg-footer__link">Latest</Link>
                <Link to="/careers" className="lg-footer__link">Careers</Link>
                <Link to="/contact" className="lg-footer__link">Contact</Link>
              </div>
            </div>

            {/* Column 2: Divisions */}
            <div className="lg-footer__col">
              <div className="lg-footer__col-title">Divisions</div>
              <div className="lg-footer__nav-list">
                <Link to="/services?division=development" className="lg-footer__link">Development Division</Link>
                <Link to="/digital-product-development" className="lg-footer__link">Product Engineering</Link>
                <Link to="/ai-development" className="lg-footer__link">AI Engineering</Link>
                <Link to="/mvp-development" className="lg-footer__link">MVP Development</Link>
                <Link to="/london" className="lg-footer__link">London Studio</Link>
                <Link to="/usa" className="lg-footer__link">USA Partner</Link>
                <Link to="/services?division=creator" className="lg-footer__link">Creator Division</Link>
              </div>
            </div>

            {/* Column 3: Studio */}
            <div className="lg-footer__col lg-footer__col--studio">
              <div className="lg-footer__col-title">Studio</div>
              <div className="lg-footer__studio-grid">
                <div className="lg-footer__info-block">
                  <p className="lg-footer__info-primary">London, UK</p>
                  <p className="lg-footer__info-secondary">Sugar House Ln, London E15 2QS<br />United Kingdom</p>
                </div>
                <div className="lg-footer__info-block">
                  <p className="lg-footer__info-primary">United States &amp; Global</p>
                  <p className="lg-footer__info-secondary">Serving US &amp; UK Startups<br />theflostudios0@gmail.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Translucent Divider */}
          <div className="lg-footer__divider" />

          {/* Bottom Row */}
          <div className="lg-footer__bottom">
            <div className="lg-footer__bottom-left">
              <p className="lg-footer__copyright">
                © {new Date().getFullYear()} Flo Studios. All rights reserved.
              </p>
              <div className="lg-footer__legal">
                <Link to="/privacy" className="lg-footer__legal-link">Privacy Policy</Link>
                <Link to="/terms" className="lg-footer__legal-link">Terms of Use</Link>
              </div>
            </div>

            {/* Liquid Glass Social Pills */}
            <div className="lg-footer__socials">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="lg-footer__social-btn"
              >
                Instagram ↗
              </a>
              <a
                href="https://vimeo.com"
                target="_blank"
                rel="noopener noreferrer"
                className="lg-footer__social-btn"
              >
                Vimeo ↗
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="lg-footer__social-btn"
              >
                Twitter / X ↗
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="lg-footer__social-btn"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
)
}
