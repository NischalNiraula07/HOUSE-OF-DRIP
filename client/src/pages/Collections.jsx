import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useSearchParams } from 'react-router-dom';
import Section from '../components/Section';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import SideNav from '../components/SideNav';
import './Collections.css';

/**
 * Collections Page
 * Product grid with filters, sorting, and quick view functionality
 * Reference: thebemagugu.com/collections/women
 */
const Collections = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    category: '', // Default to empty - shows all categories
    color: '',
    size: '',
    inStock: '',
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Sync filters from URL params on mount
  useEffect(() => {
    const category = searchParams.get('category') || '';
    const color = searchParams.get('color') || '';
    const size = searchParams.get('size') || '';

    setFilters({
      category,
      color,
      size,
      inStock: '',
    });
  }, [searchParams]);

  // Update URL when filters change
  useEffect(() => {
    const newParams = {};
    if (filters.category) newParams.category = filters.category;
    if (filters.color) newParams.color = filters.color;
    if (filters.size) newParams.size = filters.size;

    setSearchParams(newParams, { replace: true });
  }, [filters, setSearchParams]);

  useEffect(() => {
    const searchQuery = searchParams.get('search') || '';
    if (searchQuery) {
      setFilters(prev => ({ ...prev, category: 'all' }));
    }
    fetchProducts();
  }, [filters, sortBy, sortOrder, searchParams]);

  // Effect for URL search param
  useEffect(() => {
    const searchQuery = searchParams.get('search');
    if (searchQuery) {
      fetchProducts(searchQuery);
    }
  }, [searchParams]);

  const fetchProducts = async (searchQuery = '') => {
    try {
      setLoading(true);
      const queryParts = [];

      // Add search query if provided
      if (searchQuery) queryParts.push(`search=${encodeURIComponent(searchQuery)}`);

      // Only add category if it's not empty
      if (filters.category) queryParts.push(`category=${filters.category}`);

      queryParts.push(
        `sortBy=${sortBy}`,
        `sortOrder=${sortOrder}`
      );

      if (filters.color) queryParts.push(`color=${filters.color}`);
      if (filters.size) queryParts.push(`size=${filters.size}`);
      if (filters.inStock) queryParts.push(`inStock=${filters.inStock}`);

      const response = await fetch(`/api/products?${queryParts.join('&')}`);
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickView = (product) => {
    setSelectedProduct(product);
  };

  const closeQuickView = () => {
    setSelectedProduct(null);
  };

  // Group products by category for display
  const groupedProducts = products.reduce((acc, product) => {
    const category = product.category || 'pants';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(product);
    return acc;
  }, {});

  // Category display names with editorial headings
  const categoryLabels = {
    pants: { title: 'Raw Selvedge Essentials', caption: 'Classic selvedge denim crafted in Nepal' },
    jackets: { title: 'Limited Atelier Drops', caption: 'Exclusive jacket collections' },
    accessories: { title: 'Accessories', caption: 'Complete your look' },
  };

  return (
    <>
      <Helmet>
        <title>Collections | House of Drip</title>
        <meta name="description" content="Shop House of Drip denim collections. Raw selvedge denim pants from Nepal." />
      </Helmet>

      <div className="collections-page">
        {/* SideNav for desktop */}
        <SideNav />

        <Section bgVariant="white">
          {/* Hero Section */}
          <div className="collections-hero">
            <h1 className="collections-hero__title">Collections</h1>
            <p className="collections-hero__subtitle">
              Raw Nepalese selvedge denim crafted with heritage precision.
            </p>
          </div>

          {/* Mobile Filter Bar - visible on small screens */}
          <div className="collections__filter-bar collections__filter-bar--mobile">
            {/* Category Filter */}
            <div className="filter-group">
              <label className="filter-label">Category</label>
              <select
                className="filter-select"
                value={filters.category}
                onChange={e => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="">All Categories</option>
                <option value="pants">Pants</option>
                <option value="jackets">Jackets</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>

            {/* Color Filter */}
            <div className="filter-group">
              <label className="filter-label">Color</label>
              <select
                className="filter-select"
                value={filters.color}
                onChange={e => setFilters({ ...filters, color: e.target.value })}
              >
                <option value="">All Colors</option>
                <option value="Indigo">Indigo</option>
                <option value="Black">Black</option>
                <option value="Dark Blue">Dark Blue</option>
                <option value="Medium Wash">Medium Wash</option>
                <option value="Light Wash">Light Wash</option>
              </select>
            </div>

            {/* Size Filter */}
            <div className="filter-group">
              <label className="filter-label">Size</label>
              <select
                className="filter-select"
                value={filters.size}
                onChange={e => setFilters({ ...filters, size: e.target.value })}
              >
                <option value="">All Sizes</option>
                <option value="28">28</option>
                <option value="30">30</option>
                <option value="32">32</option>
                <option value="34">34</option>
                <option value="36">36</option>
                <option value="38">38</option>
                <option value="40">40</option>
              </select>
            </div>

            {/* Sort */}
            <div className="filter-group">
              <label className="filter-label">Sort By</label>
              <select
                className="filter-select"
                value={`${sortBy}-${sortOrder}`}
                onChange={e => {
                  const [newSortBy, newOrder] = e.target.value.split('-');
                  setSortBy(newSortBy);
                  setSortOrder(newOrder);
                }}
              >
                <option value="name-asc">Name ↑</option>
                <option value="name-desc">Name ↓</option>
                <option value="price-asc">Price ↓</option>
                <option value="price-desc">Price ↑</option>
              </select>
            </div>
          </div>

          {/* Product Grid with Groupings */}
          {loading ? (
            <div className="collections__loading">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="collections__empty">
              <p>No products found. Adjust your filters.</p>
              <Link to="/collections" className="btn btn--primary">
                Clear Filters
              </Link>
            </div>
          ) : filters.category === '' ? (
            /* When viewing all categories, show grouped by category */
            Object.keys(groupedProducts).map((category) => {
              // First group shows editorial heading, subsequent groups don't
              const label = categoryLabels[category] || { title: category, caption: '' };

              return (
                <div key={category} className="collections__category-group">
                  <h2 className="collections__category-title">{label.title}</h2>
                  {label.caption && <p className="collections__category-caption">{label.caption}</p>}

                  <div className="collections__grid">
                    {groupedProducts[category].map(product => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        onQuickView={handleQuickView}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            /* Single category view - show as one section */
            <div className="collections__category-group">
              <h2 className="collections__category-title">
                {categoryLabels[filters.category]?.title || 'Collection'}
              </h2>
              {categoryLabels[filters.category]?.caption && (
                <p className="collections__category-caption">
                  {categoryLabels[filters.category].caption}
                </p>
              )}

              <div className="collections__grid">
                {products.map(product => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onQuickView={handleQuickView}
                  />
                ))}
              </div>
            </div>
          )}
        </Section>
      </div>

      {/* Quick View Modal */}
      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={closeQuickView}
        />
      )}
    </>
  );
};

export default Collections;