import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

/**
 * Footer Component
 * Full-width dark footer spanning the viewport edge to edge.
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" aria-label="Site footer">
      <div className="footer__content">
        <div className="footer__column footer__column--brand">
          <Link to="/" className="footer__brand-link" aria-label="House of Drip — return to homepage">
            <img
              src="/logo/HOD_lockup_white.png"
              alt="House of Drip"
              className="footer__logo"
              width="135"
              height="66"
            />
          </Link>
          <p className="footer__brand-legal">MADE IN NEPAL · EST. 2025</p>
        </div>

        <nav className="footer__column" aria-labelledby="footer-information-heading">
          <h2 id="footer-information-heading" className="footer__heading">Information</h2>
          <ul className="footer__links">
            <li><Link to="/about">About</Link></li>
            <li><Link to="/collections">Collections</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/cart">Cart</Link></li>
          </ul>
        </nav>

        <div className="footer__column">
          <h2 className="footer__heading">Origin</h2>
          <ul className="footer__origin-list">
            <li>100% cotton</li>
            <li>Nepal crafted</li>
          </ul>
        </div>

        <nav className="footer__column footer__column--connect" aria-labelledby="footer-connect-heading">
          <h2 id="footer-connect-heading" className="footer__heading">Connect</h2>
          <ul className="footer__links">
            <li>
              <a
                href="https://instagram.com/house_of_drip_np"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit House of Drip on Instagram (opens in a new tab)"
              >
                Instagram <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li><Link to="/privacy">Privacy</Link></li>
            <li><Link to="/terms">Terms of use</Link></li>
          </ul>
        </nav>
      </div>

      <div className="footer__bottom">
        <div className="footer__bottom-inner">
          <p className="footer__copyright">&copy; {currentYear} House of Drip. All rights reserved.</p>
          <nav className="footer__utility" aria-label="Footer utility links">
            <Link to="/privacy">Privacy</Link>
            <span className="footer__separator" aria-hidden="true">·</span>
            <Link to="/terms">Terms of use</Link>
            <span className="footer__separator" aria-hidden="true">·</span>
            <button
              type="button"
              className="footer__cookie-settings"
              onClick={() => window.dispatchEvent(new CustomEvent('hod-open-cookie-preferences'))}
            >Cookie choices</button>
            <span className="footer__separator" aria-hidden="true">·</span>
            <Link to="/">Back to top <span aria-hidden="true">↑</span></Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;