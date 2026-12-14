import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './HeaderV2.css';
import CartPopup from './CartPopup';

/**
 * Header Component
 * Navigation with menu toggle for mobile, centered brand mark, and account/cart icons
 * Behavior: Sticky top, nav background changes on scroll
 * Features: Search toggle, account button, cart with count badge
 */
const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const menuButtonRef = useRef(null);

  // Focus search input when opened
  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  // Close menu and search on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    setIsCartOpen(false);
  }, [location.pathname, location.search]);

  // Body class toggle for menu open state
  useEffect(() => {
    document.body.classList.toggle('header-menu-open', isMenuOpen);
    return () => document.body.classList.remove('header-menu-open');
  }, [isMenuOpen]);

  // Escape key handler for closing menus
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;

      if (isMenuOpen) {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      } else if (isSearchOpen) {
        setIsSearchOpen(false);
      } else if (isCartOpen) {
        setIsCartOpen(false);
      } else if (isAccountOpen) {
        setIsAccountOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isSearchOpen, isMenuOpen, isCartOpen, isAccountOpen]);

  // Scroll event to change header style on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  const toggleMenu = () => {
    setIsSearchOpen(false);
    setIsCartOpen(false);
    setIsAccountOpen(false);
    setIsMenuOpen((open) => !open);
  };

  const toggleSearch = () => {
    setIsMenuOpen(false);
    setIsCartOpen(false);
    setIsAccountOpen(false);
    setIsSearchOpen((open) => !open);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = event.target.searchQuery.value.trim();
    if (!query) return;

    navigate(`/collections?search=${encodeURIComponent(query)}`);
    setIsSearchOpen(false);
  };

  const handleAccountClick = () => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
    setIsCartOpen(false);
    setIsAccountOpen((open) => !open);
  };

  const handleCartClick = () => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    setIsCartOpen(true);
  };

  const isActive = (path) => location.pathname === path;
  const isCollectionsActive = location.pathname === '/collections' || location.pathname.startsWith('/product/');
  const isHomePage = location.pathname === '/';
  const isDarkHeroPage = isHomePage || location.pathname === '/about';

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''} ${isDarkHeroPage && !scrolled ? 'header--transparent' : ''}`}>
      <div className="container header__container">
        {/* Mobile Menu Toggle */}
        <button
          ref={menuButtonRef}
          className={`header__toggle ${isMenuOpen ? 'header__toggle--open' : ''}`}
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="header__toggle-bar" />
          <span className="header__toggle-bar" />
          <span className="header__toggle-bar" />
        </button>

        {/* Desktop Navigation */}
        <nav className="header__nav" aria-label="Primary navigation">
          <ul className="header__nav-list">
            <li>
              <Link to="/collections" className={`header__nav-link ${isCollectionsActive ? 'active' : ''}`} aria-current={isCollectionsActive ? 'page' : undefined}>Collections</Link>
            </li>
            <li>
              <Link to="/about" className={`header__nav-link ${isActive('/about') ? 'active' : ''}`} aria-current={isActive('/about') ? 'page' : undefined}>About</Link>
            </li>
          </ul>
        </nav>

        {/* Brand Mark - Centered */}
        <div className="header__brand">
          <Link to="/" onClick={closeMenu} className="header__logo-link" aria-label="House of Drip home">
            <img
              src={isDarkHeroPage && !scrolled ? '/logo/HOD_lockup_white.png' : '/logo/HOD_lockup_maroon.png'}
              alt="House of Drip"
              className="header__logo"
            />
          </Link>
        </div>

        {/* Action Icons */}
        <div className="header__actions">
          <button
            className={`header__icon ${isSearchOpen ? 'header__icon--active' : ''}`}
            onClick={toggleSearch}
            aria-expanded={isSearchOpen}
            aria-controls="header-search"
            aria-label={isSearchOpen ? 'Close search' : 'Search products'}
          >
            {isSearchOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            )}
          </button>
          <button
            className={`header__icon ${isAccountOpen ? 'header__icon--active' : ''}`}
            onClick={handleAccountClick}
            aria-label="Account menu"
            aria-expanded={isAccountOpen}
            aria-controls="header-account-menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
          </button>
          <div id="header-account-menu" className={`header__account-menu ${isAccountOpen ? 'header__account-menu--open' : ''}`} aria-hidden={!isAccountOpen}>
            <p className="header__account-eyebrow">House of Drip</p>
            <p className="header__account-title">Your account</p>
            <Link to="/login" onClick={() => setIsAccountOpen(false)} className="header__account-link header__account-link--primary">Sign in</Link>
            <Link to="/login" onClick={() => setIsAccountOpen(false)} className="header__account-link">Create account</Link>
          </div>
          <button
            className={`header__icon header__icon--cart ${isCartOpen ? 'header__icon--active' : ''}`}
            onClick={handleCartClick}
            aria-label={`View cart (${cartCount} items)`}
            aria-expanded={isCartOpen}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="20" r="1" /><circle cx="20" cy="20" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && <span className="header__cart-count" aria-hidden="true">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Search Panel */}
      <div id="header-search" className={`header__search-panel ${isSearchOpen ? 'header__search-panel--open' : ''}`} aria-hidden={!isSearchOpen}>
        <form className="header__search-form" onSubmit={handleSearchSubmit} role="search">
          <label htmlFor="header-search-input" className="sr-only">Search products</label>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="header-search-input"
            ref={searchInputRef}
            type="search"
            name="searchQuery"
            className="header__search-input"
            placeholder="Search the collection"
            autoComplete="search"
            tabIndex={isSearchOpen ? 0 : -1}
          />
        </form>
      </div>

      {/* Backdrop for mobile menu */}
      {isMenuOpen && <button className="header__menu-backdrop" onClick={closeMenu} aria-label="Close menu" />}

      {/* Mobile Navigation Menu */}
      <aside id="mobile-navigation" className={`header__mobile-menu ${isMenuOpen ? 'header__mobile-menu--open' : ''}`} aria-hidden={!isMenuOpen} inert={isMenuOpen ? undefined : ''}>
        <nav className="header__mobile-nav" aria-label="Mobile navigation">
          <ul className="header__mobile-nav-list">
            <li><Link to="/" onClick={closeMenu} className={`header__mobile-nav-link ${isActive('/') ? 'active' : ''}`} aria-current={isActive('/') ? 'page' : undefined}><span>01</span>Home</Link></li>
            <li><Link to="/collections" onClick={closeMenu} className={`header__mobile-nav-link ${isCollectionsActive ? 'active' : ''}`} aria-current={isCollectionsActive ? 'page' : undefined}><span>02</span>Collections</Link></li>
            <li><Link to="/about" onClick={closeMenu} className={`header__mobile-nav-link ${isActive('/about') ? 'active' : ''}`} aria-current={isActive('/about') ? 'page' : undefined}><span>03</span>About</Link></li>
            <li><Link to="/contact" onClick={closeMenu} className={`header__mobile-nav-link ${isActive('/contact') ? 'active' : ''}`} aria-current={isActive('/contact') ? 'page' : undefined}><span>04</span>Contact</Link></li>
            <li><Link to="/login" onClick={closeMenu} className="header__mobile-nav-link header__mobile-nav-link--account"><span>05</span>Account</Link></li>
          </ul>
        </nav>
      </aside>

      {/* Cart Popup */}
      <CartPopup isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  );
};

export default Header;