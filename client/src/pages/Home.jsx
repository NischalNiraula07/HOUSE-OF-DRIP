import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { fetchWithTimeout } from '../utils/api';
import { placeholderProducts } from '../data/placeholderProducts';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    let active = true;

    fetchWithTimeout('/api/products?limit=4&sortBy=createdAt&sortOrder=desc')
      .then(response => {
        if (!response.ok) return null;
        return response.json();
      })
      .then(data => {
        if (active && data?.products) setFeaturedProducts(data.products.slice(0, 4));
      })
      .catch(error => {
        if (active) {
          console.error('Error fetching products:', error);
          setFeaturedProducts(placeholderProducts.slice(0, 4));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>House of Drip — Raw Heritage Denim</title>
        <meta name="description" content="House of Drip — raw Nepalese selvedge denim, made with heritage precision." />
      </Helmet>

      <Hero />

      {featuredProducts.length > 0 && (
        <section className="home-featured" aria-labelledby="home-featured-title">
          <header className="home-featured__header">
            <div>
              <p className="label">THE FIRST COLLECTION</p>
              <h2 id="home-featured-title">Selected pieces</h2>
            </div>
            <Link to="/collections" className="home-featured__link">View all pieces <span aria-hidden="true">→</span></Link>
          </header>
          <div className="home-featured__grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id || product.slug}
                product={product}
                onQuickView={setSelectedProduct}
              />
            ))}
          </div>
        </section>
      )}

      <section className="home-story" data-section="home-story" aria-labelledby="home-story-title">
        <p className="home-story__eyebrow label">THE FIRST COLLECTION</p>
        <div className="home-story__copy">
          <h2 id="home-story-title">Denim shaped<br />by where it begins.</h2>
          <p>
            Nepalese selvedge denim with a quiet, rugged confidence. Built for
            daily wear and made to mark every mile.
          </p>
          <Link className="home-story__link" to="/about">Read our story <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="home-craft" aria-labelledby="home-craft-title">
        <div className="home-craft__media">
          <img src="/images/editorial/macro-close.png" alt="Close-up of Nepalese denim weave" loading="lazy" />
        </div>
        <div className="home-craft__copy">
          <p className="label">ORIGIN / CONSTRUCTION</p>
          <h2 id="home-craft-title">Made slowly.<br />Worn honestly.</h2>
          <p>Heavyweight Nepalese selvedge, focused proportions and small-batch finishing shape denim that becomes more personal with time.</p>
          <dl className="home-craft__facts">
            <div><dt>Origin</dt><dd>Nepal</dd></div>
            <div><dt>Construction</dt><dd>Selvedge</dd></div>
            <div><dt>Character</dt><dd>Built to fade</dd></div>
          </dl>
          <Link className="home-craft__link" to="/about">Discover the craft <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="home-feature" aria-labelledby="home-feature-title">
        <div className="home-feature__media">
          <img
            src="/images/editorial/neatly-folded.png"
            alt="House of Drip raw denim collection"
            width="1200"
            height="600"
            loading="lazy"
          />
        </div>
        <div className="home-feature__copy">
          <p className="label">RAW NEPALESE SELVEDGE</p>
          <h2 id="home-feature-title">The foundation<br />of every pair.</h2>
          <Link className="home-feature__button" to="/collections">Shop the collection</Link>
        </div>
      </section>

      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
};

export default Home;