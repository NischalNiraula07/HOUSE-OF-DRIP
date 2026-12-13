import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { heroContent, pillars, mediaCarouselSlides, craftGalleryImages, teamMembers, testimonials, faqs, closingCTA } from '../data/aboutContent';
import { fetcher } from '../utils/api';
import './About.css';

const Reveal = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`about-reveal ${visible ? 'about-reveal--visible' : ''} ${className}`} style={{ '--reveal-delay': `${delay}ms` }}>{children}</div>;
};

const Arrow = () => <span className="about-arrow" aria-hidden="true">↗</span>;

const MediaHero = () => (
  <section className="about-hero" aria-labelledby="about-title">
    <img className="about-hero__media" src={heroContent.backgroundImage} alt="Raw Nepalese denim craftsmanship" width="1200" height="600" fetchPriority="high" />
    <div className="about-hero__shade" />
    <div className="about-hero__proof label">{heroContent.proofPoint}</div>
    <div className="about-hero__content">
      <p className="about-hero__kicker tagline">Heritage in Every Stitch</p>
      <h1 id="about-title" className="about-hero__title">
        <span>Denim, shaped</span>
        <span>by heritage.</span>
      </h1>
    </div>
    <Link className="about-hero__cta" to="/collections"><span>Explore the collection</span><Arrow /></Link>
  </section>
);

const Intro = () => (
  <section className="about-intro" aria-labelledby="about-intro-title">
    <Reveal className="about-intro__aside">
      <p className="label">OUR STORY</p>
    </Reveal>
    <Reveal className="about-intro__copy" delay={120}>
      <h2 id="about-intro-title">Built from the fabric<br />of Nepal.</h2>
      <p>House of Drip began with a simple conviction: denim should carry provenance, patience and character. Our first collection is shaped around raw Nepalese selvedge and the people who understand the weight of a well-made pair.</p>
      <p>We keep the process focused. Honest materials, small-batch thinking and details that become more personal with every wear.</p>
    </Reveal>
  </section>
);

const Pillars = () => (
  <section className="about-pillars" aria-labelledby="pillars-title">
    <Reveal><p className="about-pillars__eyebrow label">WHAT SETS US APART</p></Reveal>
    <Reveal delay={80}><h2 id="pillars-title">Made with intent.<br />Worn with character.</h2></Reveal>
    <div className="about-pillars__stack">
      {pillars.map((pillar, index) => (
        <Reveal className="about-pillar" delay={120 + index * 90} key={pillar.id}>
          <span className="about-pillar__number">0{index + 1}</span>
          <div>
            <h3>{pillar.title}</h3>
            <p>{pillar.description}</p>
          </div>
          <span className="about-pillar__mark" aria-hidden="true">{pillar.icon === 'loom' ? 'LOOM' : pillar.icon === 'denim' ? '16 OZ' : 'SMALL'}</span>
        </Reveal>
      ))}
    </div>
  </section>
);

const MediaCarousel = () => {
  const trackRef = useRef(null);
  const [slides, setSlides] = useState(mediaCarouselSlides);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    fetcher('/api/admin/settings')
      .then((response) => response.ok ? response.json() : null)
      .then((settings) => {
        if (Array.isArray(settings?.carouselSlides) && settings.carouselSlides.length) setSlides(settings.carouselSlides);
      })
      .catch(() => {});
  }, []);

  const scrollToIndex = (nextIndex) => {
    if (!slides.length || !trackRef.current) return;
    const bounded = (nextIndex + slides.length) % slides.length;
    const cards = trackRef.current.querySelectorAll('.about-carousel__card');
    const card = cards[bounded];
    if (!card) return;
    const left = card.offsetLeft - (trackRef.current.clientWidth - card.offsetWidth) / 2;
    trackRef.current.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    setIndex(bounded);
  };

  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => {
        const nextIndex = (current + 1) % slides.length;
        scrollToIndex(nextIndex);
        return nextIndex;
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.querySelectorAll('.about-carousel__card')];
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let distance = Infinity;
    cards.forEach((card, cardIndex) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const nextDistance = Math.abs(cardCenter - center);
      if (nextDistance < distance) {
        distance = nextDistance;
        closest = cardIndex;
      }
    });
    setIndex(closest);
  };

  const adaptCardWidth = (event, slide) => {
    if (!trackRef.current || slide.fitMode === 'fixed') return;
    const card = event.currentTarget.closest('.about-carousel__card');
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (!card || !naturalWidth || !naturalHeight) return;
    const trackHeight = trackRef.current.clientHeight || 620;
    const ratio = naturalWidth / naturalHeight;
    card.style.flexBasis = `${Math.round(Math.min(760, Math.max(280, trackHeight * ratio)))}px`;
  };

  if (!slides.length) return null;

  return (
    <section className="about-carousel" aria-labelledby="carousel-title">
      <div className="about-carousel__header">
        <Reveal><p className="label">CRAFT IN MOTION</p></Reveal>
        <Reveal delay={80}><h2 id="carousel-title">The process,<br />frame by frame.</h2></Reveal>
      </div>
      <Reveal className="about-carousel__stage" delay={160}>
        <div
          className="about-carousel__track"
          ref={trackRef}
          onScroll={handleScroll}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {slides.map((slide, cardIndex) => (
            <article
              className={`about-carousel__card ${slide.fitMode === 'fixed' ? 'about-carousel__card--fixed' : ''}`}
              key={slide.id || `${slide.image}-${cardIndex}`}
              style={slide.fitMode === 'fixed' ? { '--slide-ratio': slide.fixedRatio || '4 / 5' } : undefined}
            >
              <img src={slide.image} alt={slide.alt} loading={cardIndex === 0 ? 'eager' : 'lazy'} onLoad={(event) => adaptCardWidth(event, slide)} />
            </article>
          ))}
        </div>
        <div className="about-carousel__footer">
          <div className="about-carousel__progress" aria-hidden="true"><span style={{ width: `${((index + 1) / slides.length) * 100}%` }} /></div>
        </div>
      </Reveal>
    </section>
  );
};

const Gallery = () => (
  <section className="about-gallery" aria-labelledby="gallery-title">
    <Reveal><p className="about-gallery__eyebrow label">MATERIAL STUDIES</p></Reveal>
    <Reveal delay={80}><h2 id="gallery-title">The craft lives<br />in the detail.</h2></Reveal>
    <div className="about-gallery__grid">
      {craftGalleryImages.map((item, index) => (
        <Reveal className="about-gallery__item" delay={100 + index * 50} key={item.id}>
          <img src={item.image} alt={item.alt} loading="lazy" />
        </Reveal>
      ))}
    </div>
  </section>
);

const Team = () => (
  <section className="about-team" aria-labelledby="team-title">
    <Reveal><p className="label">THE PEOPLE</p></Reveal>
    <Reveal delay={80}><h2 id="team-title">Hands behind<br />the house.</h2></Reveal>
    <div className="about-team__grid">
      {teamMembers.map((member, index) => (
        <Reveal className="about-team-card" delay={120 + index * 90} key={member.id}>
          <img src={member.image} alt={`${member.name}, ${member.role}`} loading="lazy" />
          <h3>{member.name}</h3>
          <p className="label">{member.role}</p>
        </Reveal>
      ))}
    </div>
  </section>
);

const TestimonialCarousel = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const next = () => setIndex((current) => (current + 1) % testimonials.length);

  useEffect(() => {
    if (paused || testimonials.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(next, 3000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const item = testimonials[index];
  return (
    <section
      className="about-testimonials"
      aria-labelledby="testimonial-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Reveal><p className="label">FROM THE WEARERS</p></Reveal>
      <Reveal className="about-testimonials__body" delay={100}>
        <h2 id="testimonial-title">A note on the fit.</h2>
        <div className="about-testimonials__quote" key={item.id}><blockquote>“{item.quote}”</blockquote><p className="label">{item.author}</p></div>
        <div className="about-testimonials__footer">
          <div className="about-testimonials__dots">
            {testimonials.map((entry, dotIndex) => <button type="button" key={entry.id} className={dotIndex === index ? 'active' : ''} onClick={() => setIndex(dotIndex)} aria-label={`Show customer story ${dotIndex + 1}`} />)}
          </div>
        </div>
      </Reveal>
    </section>
  );
};

const FAQ = () => {
  const [open, setOpen] = useState(null);

  return (
    <section className="about-faq" aria-labelledby="faq-title">
      <div className="about-faq__heading">
        <p className="label">BEFORE YOU WEAR</p>
        <h2 id="faq-title">Questions,<br />answered.</h2>
      </div>

      <div className="about-faq__list">
        {faqs.map((faq, index) => {
          const isOpen = open === faq.id;
          const answerId = `faq-answer-${faq.id}`;

          return (
            <article className={`about-faq__item ${isOpen ? 'about-faq__item--open' : ''}`} key={faq.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpen(isOpen ? null : faq.id)}
              >
                <span className="about-faq__number">{String(index + 1).padStart(2, '0')}</span>
                <span className="about-faq__question">{faq.question}</span>
                <span className="about-faq__icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              <div id={answerId} className="about-faq__answer" hidden={!isOpen}>
                <p>{faq.answer}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

const Closing = () => (
  <section className="about-closing" aria-labelledby="closing-title">
    <div className="about-closing__media">
      <img src="/images/editorial/wide-editorial.png" alt="House of Drip denim editorial" loading="lazy" />
    </div>
    <div className="about-closing__shade" />
    <div className="about-closing__content">
      <p className="label">THE FIRST COLLECTION</p>
      <h2 id="closing-title">{closingCTA.title}</h2>
      <p>{closingCTA.subtitle}</p>
      <Link to={closingCTA.primaryHref}><span>{closingCTA.primaryText}</span><Arrow /></Link>
    </div>
  </section>
);

const About = () => (
  <>
    <Helmet>
      <title>About | House of Drip</title>
      <meta name="description" content="Discover the story, craft and people behind House of Drip raw Nepalese selvedge denim." />
    </Helmet>
    <MediaHero />
    <Intro />
    <Pillars />
    <MediaCarousel />
    <Gallery />
    <Team />
    <TestimonialCarousel />
    <FAQ />
    <Closing />
  </>
);

export default About;