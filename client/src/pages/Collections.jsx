import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useSearchParams } from 'react-router-dom';
import Section from '../components/Section';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import SideNav from '../components/SideNav';
import { fetchWithTimeout } from '../utils/api';
import { placeholderProducts } from '../data/placeholderProducts';
import './CollectionsV2.css';

/**
 * Collections Page
 * Product grid with SideNav dynamic island filters, sorting, and quick view
 */
const Collections = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Read filter state directly from URL params
  const category = searchParams.get('category') || '';
  const color = searchParams.get('color') || '';
  const size = searchParams.get('size') || '';
  const search = searchParams.get('search') || '';
  const sortBy = searchParams.get('sort') || 'name';
  const sortOrder = searchParams.get('order') || 'asc';

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const queryParts = [];

      if (category) queryParts.push(`category=${encodeURIComponent(category)}`);
      if (color) queryParts.push(`color=${encodeURIComponent(color)}`);
      if (size) queryParts.push(`size=${encodeURIComponent(size)}`);
      if (search) queryParts.push(`search=${encodeURIComponent(search)}`);

      queryParts.push(`sortBy=${sortBy}`, `sortOrder=${sortOrder}`);

      const response = await fetchWithTimeout(`/api/products?${queryParts.join('&')}`);
      if (!response.ok) throw new Error('Collection could not be loaded');
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      // Fall back to local placeholder products when API is unavailable
      // (e.g., Netlify deployment without backend, or fetch returns HTML fallback)
      setProducts(placeholderProducts);
      setLoadError('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, color, size, search, sortBy, sortOrder]);

  const handleClearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  // Group products by category for display
  const groupedProducts = products.reduce((acc, product) => {
    const cat = product.category || 'pants';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {});

  // Category display names with editorial headings
  const categoryLabels = {
    pants: { title: 'Raw Selvedge Essentials', caption: 'Heritage denim in Nepalese weight and wash.' },
  };

  return (
    <>
      <Helmet>
        <title>Collections | House of Drip</title>
        <meta name="description" content="Shop House of Drip raw Nepalese selvedge denim collections." />
      </Helmet>

      <div className="collections-page">
        {/* Mobile filter bar - single row below header on mobile */}
        {typeof window !== 'undefined' && window.innerWidth < 1024 && (
          <div className="collections-mobile-filter-bar" aria-label="Mobile collection filters">
            <div className="collections-mobile-filter-bar__brand">HOD</div>
            <div className="collections-mobile-filter-bar__count" aria-live="polite">
              <span>{String(products.length).padStart(2, '0')}</span>
              <small>PIECES</small>
            </div>
          </div>
        )}

        {/* Dynamic Island SideNav - hidden on mobile, visible on desktop */}
        {!typeof window !== 'undefined' || window.innerWidth >= 1024 && <SideNav resultCount={products.length} />}

        <Section bgVariant="white">
          {/* Hero Section */}
          <header className="collections-hero">
            <p className="collections-hero__eyebrow label">HOUSE OF DRIP / 2026</p>
            <h1 className="collections-hero__title">Collections</h1>
            <p className="collections-hero__subtitle">
              Raw Nepalese selvedge denim. Quietly made. Built to mark time.
            </p>
            {search && (
              <p className="collections-hero__search">
                Results for “{search}”{' '}
                <button
                  type="button"
                  onClick={() =>
                    setSearchParams(
                      Object.fromEntries([...searchParams].filter(([key]) => key !== 'search')),
                      { replace: true }
                    )
                  }
                >
                  Clear
                </button>
              </p>
            )}
          </header>

          {!loading && products.length > 0 && (
            <div className="collections__toolstrip" aria-label="Collection result summary">
              <div className="collections__toolstrip-count">
                <strong>{String(products.length).padStart(2, '0')}</strong>
                <span>AVAILABLE PIECES</span>
              </div>
              <div className="collections__active-filters">
                {category && <span>{category}</span>}
                {color && <span>{color}</span>}
                {size && <span>WAIST {size}</span>}
                {!category && !color && !size && <span>THE FULL COLLECTION</span>}
              </div>
              <div className="collections__toolstrip-sort">
                {(sortBy === 'price' ? 'PRICE' : 'NAME')} · {(sortOrder === 'desc' ? 'DESCENDING' : 'ASCENDING')}
              </div>
            </div>
          )}

          {/* Product Grid with Groupings */}
          {loading ? (
            <div className="collections__loading" aria-live="polite">
              {[0, 1, 2, 3].map((item) => <div className="collections__skeleton" key={item} />)}
            </div>
          ) : loadError ? (
            <div className="collections__empty" role="alert">
              <p>{loadError}</p>
              <button className="collections__clear" type="button" onClick={fetchProducts}>Try again</button>
            </div>
          ) : products.length === 0 ? (
            <div className="collections__empty">
              <p>No pieces found. Adjust the filters or search phrase.</p>
              <button className="collections__clear" type="button" onClick={handleClearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            Object.keys(groupedProducts).map((cat) => {
              const label = categoryLabels[cat] || { title: cat, caption: '' };

              return (
                <section className="collections__category-group" key={cat}>
                  <div className="collections__category-heading">
                    <h2 className="collections__category-title">{label.title}</h2>
                    {label.caption && <p className="collections__category-caption">{label.caption}</p>}
                  </div>
                  <div className="collections__grid">
                    {groupedProducts[cat].map((product, index) => (
                      <div
                        className="collections__card-wrap"
                        style={{ '--card-index': index }}
                        key={product._id || product.slug}
                      >
                        <ProductCard product={product} onQuickView={setSelectedProduct} />
                      </div>
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </Section>
      </div>

      {/* Quick View Modal */}
      {selectedProduct && <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </>
  );
};

export default Collections;