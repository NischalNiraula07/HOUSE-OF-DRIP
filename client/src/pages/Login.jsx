import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import Section from '../components/Section';
import { fetcher } from '../utils/api';
import './Login.css';

/**
 * Login / Account Page
 * Handles user authentication for the House of Drip store
 */
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await fetcher('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to sign in');
      localStorage.setItem('hod-admin-token', data.token);
      window.location.href = '/admin';
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Account | House of Drip</title>
        <meta name="description" content="Sign in to your House of Drip account. Track orders, save favorites, and checkout faster." />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <Section bgVariant="cream">
        <div className="login-page">
          <div className="login-page__brand" aria-label="House of Drip account">
            <img src="/logo/HOD_monogram_maroon.png" alt="House of Drip" />
            <p>HOUSE OF DRIP / ACCOUNT</p>
          </div>

          <div className="login__container">
            <header className="login__header">
              <p>MEMBER ACCESS</p>
              <h1 className="login-page__title">Welcome back</h1>
              <span>Sign in to manage your House of Drip account.</span>
            </header>

            <form className="login__form" onSubmit={handleSubmit}>
              <div className="login__form-group">
                <label htmlFor="email" className="login__label">Email address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="login__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="login__form-group">
                <div className="login__label-row">
                  <label htmlFor="password" className="login__label">Password</label>
                </div>
                <div className="login__password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    className="login__input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="login__password-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {error && <div className="login__error" role="alert">{error}</div>}

              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>

            <Link to="/" className="login__back-link">
              <span aria-hidden="true">←</span> Return to home
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
};

export default Login;