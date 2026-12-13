import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import Button from '../components/Button';
import Section from '../components/Section';
import { fetcher } from '../utils/api';
import './Cart.css';

/**
 * Cart Page
 * Displays items in cart with quantity controls and checkout
 */
const Cart = () => {
  const { cartItems, cartCount, cartTotal, removeFromCart, updateQuantity, clearCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [shipping, setShipping] = useState({ address: '', city: '', country: 'Nepal', postalCode: '' });

  useEffect(() => {
    if (searchParams.get('checkout') === 'success') {
      clearCart();
      setCheckoutComplete(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, clearCart, setSearchParams]);

  const submitOrder = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setCheckoutError('');
    try {
      const response = await fetcher('/api/commerce/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          shipping,
          items: cartItems.map((item) => ({ product: item.product._id, name: item.product.name, size: item.size, quantity: item.quantity, price: item.product.salePrice || item.product.price })),
          total: cartTotal,
          status: 'Pending',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Checkout could not be started');

      if (data.mode === 'stripe' && data.url) {
        window.location.assign(data.url);
        return;
      }

      clearCart();
      setIsCheckingOut(false);
      setCheckoutComplete(true);
      setCheckoutOpen(false);
    } catch (error) {
      setCheckoutError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = () => {
    setIsCheckingOut(true);
    setCheckoutOpen(true);
  };

  if (checkoutComplete) {
    return (
      <>
        <Helmet><title>Order Confirmed | House of Drip</title><meta name="robots" content="noindex,nofollow" /></Helmet>
        <Section bgVariant="white">
          <div className="cart-page__empty">
            <h1>Thank you for your order</h1>
            <p>Your order has been received. We will contact you with the next steps.</p>
            <Link to="/collections"><Button variant="primary" size="lg">Continue Shopping</Button></Link>
          </div>
        </Section>
      </>
    );
  }

  if (cartCount === 0) {
    return (
      <>
        <Helmet>
          <title>Your Cart | House of Drip</title>
          <meta name="description" content="Your shopping cart is empty. Browse our denim collections." />
          <meta name="robots" content="noindex,nofollow" />
        </Helmet>

        <Section bgVariant="white">
          <div className="cart-page__empty">
            <h1>Your Cart</h1>
            <p>Your cart is empty.</p>
            <Link to="/collections">
              <Button variant="primary" size="lg">
                Browse Collections
              </Button>
            </Link>
          </div>
        </Section>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Your Cart | House of Drip</title>
        <meta name="description" content="Review your cart and proceed to checkout at House of Drip." />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <Section bgVariant="white">
        <div className="cart-page">
          <h1 className="cart-page__title">Your Cart</h1>

          <div className="cart__items">
            {cartItems.map((item, index) => (
              <div key={`${item.product._id}-${item.size}-${index}`} className="cart__item">
                <img
                  src={item.product.images?.[0]?.url || '/images/products/default-placeholder.svg'}
                  alt={item.product.name}
                  className="cart__item-image"
                />

                <div className="cart__item-details">
                  <h3 className="cart__item-name">
                    <Link to={`/product/${item.product.slug}`}>{item.product.name}</Link>
                  </h3>
                  <p className="cart__item-size">Size: {item.size}</p>
                  <p className="cart__item-price">
                    ${(item.product.salePrice || item.product.price).toFixed(2)}
                  </p>

                  <div className="cart__item-actions">
                    <div className="cart__quantity">
                      <button
                        className="cart__qty-btn"
                        onClick={() => updateQuantity(item.product._id, item.size, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="cart__qty-value">{item.quantity}</span>
                      <button
                        className="cart__qty-btn"
                        onClick={() => updateQuantity(item.product._id, item.size, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="cart__remove-btn"
                      onClick={() => removeFromCart(item.product._id, item.size)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart__summary">
            <div className="cart__summary-row">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="cart__summary-row cart__total">
              <span>Total</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleCheckout}
              disabled={isCheckingOut}
            >
              {isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
            </Button>

            <Link to="/collections" className="cart__continue-link">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </Section>

      {checkoutOpen && (
        <div className="checkout-modal">
          <div className="checkout-modal__content" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
            <h2 id="checkout-title">Checkout</h2>

            <form onSubmit={submitOrder} className="checkout-form">
              <div className="checkout-form__section">
                <h3>Customer Information</h3>
                <div className="checkout-form__group">
                  <label htmlFor="customer-name">Name</label>
                  <input
                    type="text"
                    id="customer-name"
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    required
                  />
                </div>
                <div className="checkout-form__group">
                  <label htmlFor="customer-email">Email</label>
                  <input
                    type="email"
                    id="customer-email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    required
                  />
                </div>
                <div className="checkout-form__group">
                  <label htmlFor="customer-phone">Phone</label>
                  <input
                    type="tel"
                    id="customer-phone"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="checkout-form__section">
                <h3>Shipping Information</h3>
                <div className="checkout-form__group">
                  <label htmlFor="shipping-address">Address</label>
                  <input
                    type="text"
                    id="shipping-address"
                    value={shipping.address}
                    onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                    required
                  />
                </div>
                <div className="checkout-form__group">
                  <label htmlFor="shipping-city">City</label>
                  <input
                    type="text"
                    id="shipping-city"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    required
                  />
                </div>
                <div className="checkout-form__group">
                  <label htmlFor="shipping-country">Country</label>
                  <select
                    id="shipping-country"
                    value={shipping.country}
                    onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                    required
                  >
                    <option value="Nepal">Nepal</option>
                    <option value="India">India</option>
                    <option value="Bhutan">Bhutan</option>
                    <option value="Bangladesh">Bangladesh</option>
                    <option value="Sri Lanka">Sri Lanka</option>
                    <option value="Maldives">Maldives</option>
                  </select>
                </div>
                <div className="checkout-form__group">
                  <label htmlFor="shipping-postal-code">Postal Code</label>
                  <input
                    type="text"
                    id="shipping-postal-code"
                    value={shipping.postalCode}
                    onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="checkout-form__actions">
                {checkoutError && <p className="checkout-form__error" role="alert">{checkoutError}</p>}
                <Button
                  variant="secondary"
                  onClick={() => { setCheckoutOpen(false); setIsCheckingOut(false); }}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Order'}
                </Button>
              </div>

              {checkoutError && (
                <div className="checkout-form__error">
                  {checkoutError}
                </div>
              )}
            </form>

            {checkoutComplete && (
              <div className="checkout-modal__confirmation">
                <h3>Thank you for your order!</h3>
                <p>Your order has been successfully placed.</p>
                <Button variant="primary" onClick={() => setCheckoutComplete(false)}>
                  Continue Shopping
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;