import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import './ProductCardV2.css';

const defaultPlaceholder = '/images/products/pants-placeholder.svg';

/**
 * ProductCard Component
 * Displays a product thumbnail, name, price, and quick add functionality
 *
 * @param {Object} product - Product data
 * @param {Function} onQuickView - Open quick view modal handler
 */
const ProductCard = ({ product, onQuickView }) => {
  const {
    name,
    slug,
    images,
    price,
    salePrice,
    inStock,
  } = product;

  const normalizePlaceholder = (image) => {
    if (!image?.url) return defaultPlaceholder;
    return image.url.endsWith('.svg') ? defaultPlaceholder : image.url;
  };

  const primaryImage = normalizePlaceholder(images?.[0]);
  const hoverImage = images?.[1] ? normalizePlaceholder(images[1]) : null;
  const hasDiscount = salePrice && salePrice < price;
  const hasMultipleImages = Boolean(hoverImage && hoverImage !== primaryImage);

  const handleImageError = (e) => {
    e.currentTarget.src = defaultPlaceholder;
  };

  return (
    <article className={`product-card ${hasMultipleImages ? 'product-card--with-hover' : ''}`}>
      <div className="product-card__image-container">
        <Link to={`/product/${slug}`} className="product-card__link">
          <img
            src={primaryImage}
            alt={`${name}`}
            className="product-card__image"
            data-primary="true"
            loading="lazy"
            onError={handleImageError}
          />
          {hasMultipleImages && (
            <img
              src={hoverImage}
              alt={`${name} alternate view`}
              className="product-card__image"
              data-hover="true"
              loading="lazy"
              onError={handleImageError}
            />
          )}
        </Link>
        {hasDiscount && (
          <span className="product-card__badge">
            {Math.round((1 - salePrice / price) * 100)}% OFF
          </span>
        )}
        {!inStock && <span className="product-card__out-of-stock">Sold out</span>}
      </div>

      <div className="product-card__content">
        <h3 className="product-card__name">
          <Link to={`/product/${slug}`} className="product-card__link-text">
            {name}
          </Link>
        </h3>

        <div className="product-card__price">
          {hasDiscount ? (
            <>
              <span className="product-card__price-sale">${salePrice.toFixed(2)}</span>
              <span className="product-card__price-original">${price.toFixed(2)}</span>
            </>
          ) : (
            <span className="product-card__price-regular">${price.toFixed(2)}</span>
          )}
        </div>

        <Button
          variant={inStock ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => onQuickView?.(product)}
          disabled={!inStock}
        >
          Quick view
        </Button>
      </div>
    </article>
  );
};

export default ProductCard;