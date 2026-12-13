import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Collections from './pages/Collections';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Admin from './pages/Admin';
import Terms from './pages/Terms';
import { CartProvider } from './contexts/CartContext';
import CookieConsent from './components/CookieConsent';
import './styles/main.css';
import './pages/Cart.css';
import './pages/Login.css';
import './pages/Contact.css';

function AppContent() {
  const location = useLocation();
  const hasOverlayHeader = location.pathname === '/' || location.pathname === '/about';

  return (
    <div className={`app ${hasOverlayHeader ? 'app--overlay-header' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <main id="main-content" className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AppContent />
        <CookieConsent />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;