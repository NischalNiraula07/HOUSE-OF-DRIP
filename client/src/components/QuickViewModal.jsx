import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import { useCart } from '../contexts/CartContext';
import './QuickViewModalV2.css';

const defaultPlaceholder = '/images/products/pants-placeholder.svg';
const AVAILABLE_SIZES = ['28', '30', '32', '34', '36', '38', '40'];

/**
 * QuickViewModal Component
 * Full-featured product preview overlay that stays on the collections page.
 *
 * Features:
 * - Proper 2-column editorial layout: imagery on the left, full product story on the right
 * - Interactive size pill selector (with available sizes from product or fallback run)
 * - Quantity stepper (1-10)
 * - Direct Add to Cart with live feedback
 * - Thumbnail gallery selector with active indicator
 * - Heritage provenance badges (crafted in Nepal, raw selvedge weight)
 * - Deep link to full product detail page
 * - Esc key, backdrop click, and trapped focus handling with body-scroll lock
 */
const QuickViewModal = ({ product, onClose }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('30');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const closeBtnRef = useRef(null);
  const modalContentRef = useRef(null);
  const { addToCart } = useCart();

  // Reset local state when product changes
  useEffect(() => {
    if (product) {
      setSelectedImageIndex(0);
      setSelectedSize(product.size || '30');
      setQuantity(1);
      setAdded(false);
    }
  }, [product]);

  // Lock body scroll and trap focus while open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the close button on mount
    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      // Simple focus trap within modalContent
      if (e.key === 'Tab' && modalContentRef.current) {
        const focusables = modalContentRef.current.querySelectorAll(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!product) return null;

  const {
    name,
    slug,
    images = [],
    price,
    salePrice,
    description,
    inStock = true,
    color,
    origin,
    material,
    sku,
  } = product;

  const galleryImages = images.length > 0
    ? images.map((image) => ({
        ...image,
        url: image.url?.endsWith('.svg') ? defaultPlaceholder : image.url,
      }))
    : [{ url: defaultPlaceholder, alt: name }];
  const currentImage = galleryImages[selectedImageIndex] || galleryImages[0];
  const hasDiscount = salePrice && salePrice < price;
  const currentPrice = salePrice || price;
  const discountPercent = hasDiscount ? Math.round((1 - salePrice / price) * 100) : null;

  const handleImageError = (e) => {
    e.target.src = defaultPlaceholder;
  };

  const handleAddToCart = () => {
    if (!inStock) return;
    for (let i = 0; i < quantity; i++) {
      addToCart(product, selectedSize);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  const handleQuantityChange = (delta) => {
    setQuantity((prev) => Math.max(1, Math.min(10, prev + delta)));
  };

  return (
    <div
      className="modal-overlay active"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${name}`}
    >
      <div
        className="modal-content"
        ref={modalContentRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          className="modal-close"
          onClick={onClose}
          aria-label="Close preview"
          type="button"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="modal-body">
          {/* Column 1: Gallery */}
          <div className="modal-gallery">
            <div className="modal-gallery-main">
              <img
                src={currentImage.url}
                alt={currentImage.alt || name}
                className="modal-gallery-main-image"
                onError={handleImageError}
              />
              {hasDiscount && (
                <span className="modal-badge">{discountPercent}% OFF</span>
              )}
              {!inStock && (
                <span className="modal-badge modal-badge--soldout">Sold Out</span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="modal-gallery-thumbnails" role="tablist" aria-label="Product views">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === selectedImageIndex}
                    aria-label={`View angle ${idx + 1}`}
                    className={`modal-thumbnail ${idx === selectedImageIndex ? 'active' : ''}`}
                    onClick={() => setSelectedImageIndex(idx)}
                  >
                    <img src={img.url} alt={img.alt || `${name} view ${idx + 1}`} onError={handleImageError} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Product Story & Actions */}
          <div className="modal-info">
            <header className="modal-header">
              <span className="modal-eyebrow">
                {origin || 'Nepal'} • {material || '100% Selvedge Cotton'}
              </span>
              <h2 className="modal-title">{name}</h2>

              <div className="modal-price">
                {hasDiscount ? (
                  <>
                    <span className="modal-price-sale">${salePrice.toFixed(2)}</span>
                    <span className="modal-price-original">${price.toFixed(2)}</span>
                    <span className="modal-price-save">Save ${(price - salePrice).toFixed(2)}</span>
                  </>
                ) : (
                  <span className="modal-price-regular">${price.toFixed(2)}</span>
                )}
              </div>
            </header>

            <p className="modal-description">{description}</p>

            {/* Product Meta Pills */}
            <div className="modal-meta-row">
              {color && (
                <div className="modal-meta-item">
                  <span className="modal-meta-label">Color</span>
                  <span className="modal-meta-value">{color}</span>
                </div>
              )}
              {sku && (
                <div className="modal-meta-item">
                  <span className="modal-meta-label">SKU</span>
                  <span className="modal-meta-value">{sku}</span>
                </div>
              )}
              <div className="modal-meta-item">
                <span className="modal-meta-label">Availability</span>
                <span className={`modal-meta-value ${inStock ? 'in-stock' : 'out-of-stock'}`}>
                  {inStock ? 'Ready to Ship' : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Size Selector as interactive pills */}
            <div className="modal-option-group">
              <div className="modal-option-header">
                <span className="modal-option-label">Waist Size (inches)</span>
                <span className="modal-option-selected">Selected: {selectedSize}</span>
              </div>
              <div className="modal-size-pills" role="radiogroup" aria-label="Select waist size">
                {AVAILABLE_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    role="radio"
                    aria-checked={selectedSize === sz}
                    className={`modal-size-pill ${selectedSize === sz ? 'modal-size-pill--active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="modal-option-group">
              <span className="modal-option-label">Quantity</span>
              <div className="modal-quantity-row">
                <div className="modal-stepper" role="group" aria-label="Quantity selector">
                  <button
                    type="button"
                    className="modal-stepper-btn"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || !inStock}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="modal-stepper-value" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="modal-stepper-btn"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= 10 || !inStock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <span className="modal-subtotal">
                  Subtotal: <strong>${(currentPrice * quantity).toFixed(2)}</strong>
                </span>
              </div>
            </div>

            {/* Actions: Add to Cart + Full Details Link */}
            <div className="modal-actions">
              <Button
                variant={added ? 'secondary' : 'primary'}
                size="md"
                className={`modal-add-btn ${added ? 'modal-add-btn--success' : ''}`}
                onClick={handleAddToCart}
                disabled={!inStock}
              >
                {added ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Added {quantity} to Cart
                  </>
                ) : inStock ? (
                  `Add to Cart • $${(currentPrice * quantity).toFixed(2)}`
                ) : (
                  'Out of Stock'
                )}
              </Button>

              <Link
                to={`/product/${slug}`}
                className="modal-view-details-link"
                onClick={onClose}
              >
                View Full Product Story →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
