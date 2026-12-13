import React, { useEffect, useState } from 'react';
import './CookieConsent.css';

const STORAGE_KEY = 'hod-cookie-consent';

const loadGoogleAnalytics = (measurementId) => {
  if (!measurementId || document.querySelector(`script[data-hod-ga="${measurementId}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  script.dataset.hodGa = measurementId;
  document.head.appendChild(script);
};

const CookieConsent = () => {
  const [choice, setChoice] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'accepted' || saved === 'declined') {
      setChoice(saved);
      setVisible(false);
      if (saved === 'accepted') loadGoogleAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID);
    } else {
      setVisible(true);
    }

    const reopen = () => setVisible(true);
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && choice) setVisible(false);
    };
    window.addEventListener('hod-open-cookie-preferences', reopen);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('hod-open-cookie-preferences', reopen);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [choice]);

  const saveChoice = (nextChoice) => {
    localStorage.setItem(STORAGE_KEY, nextChoice);
    setChoice(nextChoice);
    setVisible(false);
    if (nextChoice === 'accepted') loadGoogleAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID);
  };

  if (!visible) return null;

  return (
    <aside className="cookie-consent" role="dialog" aria-labelledby="cookie-consent-title" aria-describedby="cookie-consent-copy">
      <div>
        <p className="cookie-consent__eyebrow">PRIVACY CHOICE</p>
        <h2 id="cookie-consent-title">Cookies & analytics</h2>
        <p id="cookie-consent-copy">We use essential storage to keep shopping features working. Analytics are only enabled if you agree.</p>
      </div>
      <div className="cookie-consent__actions">
        <button type="button" className="cookie-consent__decline" onClick={() => saveChoice('declined')}>Decline</button>
        <button type="button" className="cookie-consent__accept" onClick={() => saveChoice('accepted')}>Accept analytics</button>
      </div>
      <span className="cookie-consent__choice" aria-hidden="true">{choice || ''}</span>
    </aside>
  );
};

export default CookieConsent;
