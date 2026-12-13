import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Section from '../components/Section';
import Button from '../components/Button';

/**
 * 404 Not Found Page
 */
const NotFound = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | House of Drip</title>
        <meta name="description" content="Page not found. Browse our collections at House of Drip." />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <Section bgVariant="white">
        <div className="notfound__content" style={{ textAlign: 'center' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--font-size-5xl)',
            marginBottom: 'var(--spacing-6)',
          }}>
            404
          </h1>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--font-size-3xl)',
            marginBottom: 'var(--spacing-8)',
          }}>
            Page Not Found
          </h2>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--font-size-lg)',
            color: 'var(--color-ink)',
            marginBottom: 'var(--spacing-8)',
          }}>
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
          <Link to="/" style={{ display: 'inline-block' }}>
            <Button variant="primary" size="lg">
              Return to Home
            </Button>
          </Link>
        </div>
      </Section>
    </>
  );
};

export default NotFound;