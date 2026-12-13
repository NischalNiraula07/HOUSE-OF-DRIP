import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Section from '../components/Section';
import Button from '../components/Button';
import { fetcher } from '../utils/api';
import './Contact.css';

/**
 * Contact Page
 * Contact form for House of Drip inquiries
 */
const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetcher('/api/commerce/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Message could not be sent');
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      setSubmitError(error.message || 'We could not send your message. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact | House of Drip</title>
        <meta name="description" content="Contact House of Drip for inquiries, collaborations, or support." />
      </Helmet>

      <Section bgVariant="white">
        <div className="contact-page">
          <h1 className="contact-page__title">Contact</h1>

          {submitted ? (
            <div className="contact__success">
              <h2>Thank you for your message!</h2>
              <p>We will get back to you shortly.</p>
              <Link to="/">
                <Button variant="primary">Return to Home</Button>
              </Link>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit}>
              <div className="contact__form-group">
                <label htmlFor="name" className="contact__label">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="contact__input"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact__form-group">
                <label htmlFor="email" className="contact__label">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="contact__input"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact__form-group">
                <label htmlFor="subject" className="contact__label">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  className="contact__input"
                  value={formData.subject}
                  onChange={handleChange}
                />
              </div>

              <div className="contact__form-group">
                <label htmlFor="message" className="contact__label">Message</label>
                <textarea
                  id="message"
                  name="message"
                  className="contact__textarea"
                  rows="6"
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              {submitError && <p className="contact__error">{submitError}</p>}

              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          )}
        </div>
      </Section>
    </>
  );
};

export default Contact;