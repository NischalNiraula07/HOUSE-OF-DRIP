import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import './Terms.css';

const Terms = () => (
  <section className="page page--legal">
    <Helmet>
      <title>Terms of Use | House of Drip</title>
      <meta name="description" content="Terms of use for the House of Drip website and store." />
      <meta name="robots" content="index,follow" />
    </Helmet>

    <header className="legal__header">
      <p>LEGAL / HOUSE OF DRIP</p>
      <h1 className="page__title">Terms of Use</h1>
      <span>Last updated: December 13, 2026</span>
    </header>

    <div className="legal__content">
      <p>By accessing or purchasing from House of Drip, you agree to these Terms of Use. If you do not agree, please do not use the website.</p>

      <h2>Purchases and Payment</h2>
      <p>Prices are displayed in USD unless otherwise stated. Orders are accepted only after successful payment or confirmation by House of Drip. We may decline or cancel orders in cases of suspected fraud, inventory errors, or pricing mistakes.</p>

      <h2>Product Information</h2>
      <p>We aim to present accurate product descriptions and colors. Raw denim is a natural product: fade, shrinkage, texture, and fit may vary. Denim care and approximate shrinkage information is provided for guidance.</p>

      <h2>Shipping and Delivery</h2>
      <p>Delivery estimates begin after payment and order processing. Shipping costs, import duties, and delivery availability depend on the destination and will be shown during checkout where applicable.</p>

      <h2>Returns and Exchanges</h2>
      <p>Return and exchange eligibility is determined at the time of sale. Final-sale, customized, washed, altered, worn, or damaged items may not be eligible. Contact us within a reasonable period after delivery before returning an item.</p>

      <h2>Website Use</h2>
      <p>You may not misuse the website, interfere with its operation, attempt unauthorized access, introduce harmful code, or use it for unlawful resale or false transactions.</p>

      <h2>Intellectual Property</h2>
      <p>The House of Drip name, logo, branding, product presentation, editorial content, and website design are protected by applicable intellectual property laws. No content may be reproduced without written permission.</p>

      <h2>Privacy</h2>
      <p>Personal information is handled according to our <Link to="/privacy">Privacy Policy</Link>.</p>

      <h2>Limitation of Liability</h2>
      <p>To the fullest extent permitted by law, House of Drip is not liable for indirect, incidental, or consequential losses arising from use of the website or purchase of products.</p>

      <h2>Contact</h2>
      <p>Questions about these terms may be sent to <a href="mailto:info@houseofdrip.com">info@houseofdrip.com</a>.</p>
    </div>
  </section>
);

export default Terms;
