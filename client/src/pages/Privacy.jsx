import React from 'react';
import { Helmet } from 'react-helmet';
import './Privacy.css';

/**
 * Privacy Policy Page
 * House of Drip privacy and customer data notice
 */
const Privacy = () => {
  return (
    <section className="page page--privacy">
      <Helmet>
        <title>Privacy Policy | House of Drip</title>
        <meta name="description" content="Privacy practices for House of Drip website, orders, and analytics." />
        <meta name="robots" content="index,follow" />
      </Helmet>

      <header className="privacy__header">
        <p>LEGAL / HOUSE OF DRIP</p>
        <h1 className="page__title">Privacy Policy</h1>
        <span>Last updated: December 13, 2026</span>
      </header>

      <p>
        This Privacy Policy describes how we collect, use, and safeguard your information when you
        visit our website.
      </p>

      <h2>Information We Collect</h2>
      <ul>
        <li>Personal information you provide (name, email, address, payment details)</li>
        <li>Device information (browser, IP address, cookies)</li>
      </ul>

      <h2>How We Use Your Information</h2>
      <ul>
        <li>To process and fulfill your orders</li>
        <li>To communicate with you about your account</li>
        <li>To improve our website and services</li>
      </ul>

      <h2>Data Security</h2>
      <p>We implement security measures to protect your information.</p>

      <h2>Children&apos;s Privacy</h2>
      <p>Our services are not intended for users under 13.</p>

      <h2>Cookies and Analytics</h2>
      <p>Essential local storage keeps your cart and, where available, your preferences. Analytics cookies are not loaded unless you accept analytics in the cookie choices control.</p>

      <h2>Your Choices</h2>
      <p>You can accept or decline analytics from the cookie notice and change that choice later using “Cookie choices” in the footer.</p>

      <h2>Data Sharing and Payment Providers</h2>
      <p>We share information only when needed to operate the store, fulfill orders, prevent fraud, process payments, provide customer support, or comply with law. Payment information is handled by the applicable payment provider and is not stored in this website&apos;s application database.</p>

      <h2>Data Retention</h2>
      <p>We retain account, order, inquiry, and security information only for as long as reasonably necessary to provide services, satisfy legal obligations, resolve disputes, and prevent fraud.</p>

      <h2>International Processing</h2>
      <p>Your information may be processed in countries where our service providers operate. Appropriate safeguards are used where required by applicable law.</p>

      <h2>Your Rights and Choices</h2>
      <p>Depending on your location, you may request access, correction, deletion, restriction, or a copy of personal information. You may also withdraw optional analytics consent using the Cookie choices control in the footer.</p>

      <h2>Contact Us</h2>
      <p>For questions, email <a href="mailto:privacy@houseofdrip.com">privacy@houseofdrip.com</a>.</p>
    </section>
  );
};

export default Privacy;