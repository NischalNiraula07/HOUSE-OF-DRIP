import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './HeroV2.css';

/**
 * Hero Component - Full-viewport brand-led hero
 * Featuring a poster image, staggered text reveals, one primary CTA with badge,
 * and a scroll cue
 */
const Hero = () => {
  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  // Intersection Observer for hero visibility
  useEffect(() => {
    const node = heroRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause video if reduced motion is preferred
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      videoRef.current?.pause();
    }
  }, []);

  // Scroll to story section
  const scrollToStory = () => {
    document.querySelector('[data-section="home-story"]')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={heroRef}
      className={`hero ${isVisible ? 'hero--visible' : ''}`}
      id="hero"
      aria-labelledby="hero-title"
    >
      {/* Background Media - Video with Poster Fallback */}
      <div className="hero__media" aria-hidden="true">
        {!videoFailed && (
          <video
            ref={videoRef}
            className="hero__video"
            src="/videos/denim-fashion.mp4"
            poster="/images/editorial/wide-editorial.png"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
          />
        )}
        {videoFailed && (
          <img
            className="hero__poster"
            src="/images/editorial/wide-editorial.png"
            alt=""
            width="1920"
            height="1080"
            fetchPriority="high"
          />
        )}
        <div className="hero__shade" />
      </div>

      {/* Origin Label */}
      <div className="hero__origin label">
        <span>MADE IN NEPAL</span>
        <span>EST. 2025</span>
      </div>

      {/* Content Container */}
      <div className="hero__content">
        {/* Tagline */}
        <p className="hero__tagline tagline">Heritage in Every Stitch</p>

        {/* Title with Staggered Text Reveals */}
        <h1 className="hero__title" id="hero-title">
          <span className="hero__title-line">Raw denim.</span>
          <span className="hero__title-line">Refined edge.</span>
        </h1>

        {/* Primary CTA Button */}
        <div className="hero__cta">
          <Link className="hero__button" to="/collections">
            <span>Explore the collection</span>
            <span className="hero__button-badge">01</span>
          </Link>
        </div>
      </div>

      {/* Scroll Cue Button */}
      <button className="hero__scroll" type="button" onClick={scrollToStory} aria-label="Scroll to our story">
        <span>Discover</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </button>
    </section>
  );
};

export default Hero;