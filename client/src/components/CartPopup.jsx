import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './CartPopup.css';

/**
 * Cart Popup Component
 * Mini cart display that appears in the header actions area
 */
const CartPopup = ({ isOpen, onClose }) => {
  const popupRef = useRef(null);
  const { cartItems, cartTotal, removeFromCart, updateQuantity } = useCart();

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="cart-popup" ref={popupRef} role="dialog" aria-label="Shopping cart" aria-modal="true">
      <div className="cart-popup__header">
        <h3 className="cart-popup__title">Your Cart</h3>
        <button className="cart-popup__close" onClick={onClose} aria-label="Close cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-popup__empty">
          <p>Your cart is empty</p>
          <Link to="/collections" className="cart-popup__shop-link" onClick={onClose}>
            Browse collections
          </Link>
        </div>
      ) : (
        <div className="cart-popup__items">
          {cartItems.map((item, index) => (
            <div key={`${item.product._id}-${item.size}-${index}`} className="cart-popup__item">
              <img
                src={item.product.images?.[0]?.url || '/images/products/default-placeholder.svg'}
                alt={item.product.name}
                className="cart-popup__item-image"
              />
              <div className="cart-popup__item-details">
                <h4 className="cart-popup__item-name">{item.product.name}</h4>
                <p className="cart-popup__item-size">Size: {item.size}</p>
                <p className="cart-popup__item-price">
                  ${(item.product.salePrice || item.product.price).toFixed(2)} × {item.quantity}
                </p>
                <div className="cart-popup__item-actions">
                  <button
                    className="cart-popup__qty-btn"
                    onClick={() => updateQuantity(item.product._id, item.size, item.quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="cart-popup__qty-value">{item.quantity}</span>
                  <button
                    className="cart-popup__qty-btn"
                    onClick={() => updateQuantity(item.product._id, item.size, item.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
              <button
                className="cart-popup__remove-btn"
                onClick={() => removeFromCart(item.product._id, item.size)}
                aria-label="Remove item"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="cart-popup__footer">
        <div className="cart-popup__summary-row">
          <span>Subtotal</span>
          <span>${cartTotal.toFixed(2)}</span>
        </div>
        <Link to="/cart" className="cart-popup__view-cart" onClick={onClose}>View cart</Link>
      </div>
    </div>
  );
};

export default CartPopup;