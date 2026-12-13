import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import Section from '../components/Section';
import Button from '../components/Button';
import { useCart } from '../contexts/CartContext';
import { fetchWithTimeout } from '../utils/api';
import './ProductDetail.css';

const defaultPlaceholder = '/images/products/default-placeholder.svg';

/**
 * Product Detail Page
 * Individual product view with gallery, video, options, and add to cart
 */
const ProductDetail = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const response = await fetchWithTimeout(`/api/products/slug/${slug}`);
      if (!response.ok) throw new Error('Product could not be loaded');
      const data = await response.json();
      setProduct(data);
      if (data?.size) setSelectedSize(data.size);
    } catch (error) {
      console.error('Error fetching product:', error);
      setLoadError(error.name === 'AbortError' ? 'The product request timed out.' : 'This product could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (e) => {
    e.target.src = defaultPlaceholder;
  };

  const handleAddToCart = () => {
    addToCart(product, selectedSize);
  };

  if (loading) {
    return (
      <Section>
        <div className="product-detail__loading">Loading...</div>
      </Section>
    );
  }

  if (loadError) {
    return (
      <Section>
        <div className="product-detail__error" role="alert">
          <h3>{loadError}</h3>
          <button type="button" className="btn btn--primary" onClick={fetchProduct}>Try again</button>
          <Link to="/collections" className="btn btn--secondary">Browse Collections</Link>
        </div>
      </Section>
    );
  }

  if (!product) {
    return (
      <Section>
        <div className="product-detail__not-found">
          <h3>Product Not Found</h3>
          <Link to="/collections" className="btn btn--primary">
            Browse Collections
          </Link>
        </div>
      </Section>
    );
  }

  const {
    name,
    images,
    video,
    price,
    salePrice,
    description,
    inStock,
    color,
    origin,
    material,
  } = product;

  const primaryImage = images?.[0]?.url || defaultPlaceholder;
  const hasDiscount = salePrice && salePrice < price;

  return (
    <>
      <Helmet>
        <title>{name} | House of Drip</title>
        <meta name="description" content={description || `${name} by House of Drip, made in Nepal.`} />
        <meta property="og:type" content="product" />
        <meta property="og:title" content={`${name} | House of Drip`} />
        <meta property="og:description" content={description || ''} />
        {primaryImage && <meta property="og:image" content={primaryImage} />}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name,
            description,
            image: images?.map((image) => image.url).filter(Boolean) || [],
            brand: { '@type': 'Brand', name: 'House of Drip' },
            material,
            color,
            countryOfOrigin: 'NP',
            offers: {
              '@type': 'Offer',
              priceCurrency: 'USD',
              price: salePrice || price,
              availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            },
          })}
        </script>
      </Helmet>

      <Section bgVariant="white">
        <div className="product-detail__container">
          {/* Image Gallery / Video */}
          <div className="product-detail__gallery">
            {/* Main Media Display */}
            <div className="product-detail__gallery-main">
              {video?.url ? (
                <div className="product-detail__video-wrapper">
                  <video
                    className="product-detail__main-video"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                  >
                    <source src={video.url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : (
                <img
                  src={images?.[selectedImageIndex]?.url || primaryImage}
                  alt={images?.[selectedImageIndex]?.alt || name}
                  className="product-detail__main-image"
                  onError={handleImageError}
                />
              )}
            </div>

            {/* Thumbnails */}
            {images?.length > 0 && (
              <div className="product-detail__thumbnails">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    className={`product-detail__thumbnail ${idx === selectedImageIndex ? 'active' : ''}`}
                    onClick={() => setSelectedImageIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={img.url} alt={img.alt} onError={handleImageError} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="product-detail__info">
            <h1 className="product-detail__title">{name}</h1>

            <div className="product-detail__price">
              {hasDiscount ? (
                <>
                  <span className="product-detail__price-sale">
                    ${salePrice.toFixed(2)}
                  </span>
                  <span className="product-detail__price-original">
                    ${price.toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="product-detail__price-regular">
                  ${price.toFixed(2)}
                </span>
              )}
            </div>

            <p className="product-detail__description">{description}</p>

            {/* Fabric/Origin specs */}
            <div className="product-detail__specs">
              MADE IN {origin || 'NEPAL'} • {material || '100% COTTON'} selvedge denim
            </div>

            <div className="product-detail__options">
              {/* Size Selection */}
              <div className="product-detail__option-group">
                <label className="product-detail__label">Size</label>
                <select
                  className="product-detail__size-select"
                  value={selectedSize}
                  onChange={e => setSelectedSize(e.target.value)}
                >
                  <option value="28">28</option>
                  <option value="30">30</option>
                  <option value="32">32</option>
                  <option value="34">34</option>
                  <option value="36">36</option>
                  <option value="38">38</option>
                  <option value="40">40</option>
                </select>
              </div>

              {/* Color Info */}
              <div className="product-detail__option-group">
                <label className="product-detail__label">Color</label>
                <span className="product-detail__color-value">{color}</span>
              </div>
            </div>

            <div className="product-detail__actions">
              <Button
                variant={inStock ? 'primary' : 'secondary'}
                onClick={handleAddToCart}
                disabled={!inStock}
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
              <Link to="/collections" className="product-detail__back-link">
                ← Back to Collections
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
};

export default ProductDetail;