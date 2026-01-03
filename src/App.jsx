import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Store from './pages/Store'
import Collections from './pages/Collections'
import About from './pages/About'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ProductDetail from './pages/ProductDetail'
import Search from './pages/Search'
import Contact from './pages/Contact'
import Wishlist from './pages/Wishlist'
import Login from './pages/Login'
import Signup from './pages/Signup'
import NotFound from './pages/NotFound'
import AdminDashboard from './pages/AdminDashboard'
import AdminProducts from './pages/AdminProducts'
import AdminProductForm from './pages/AdminProductForm'
import AdminOrders from './pages/AdminOrders'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { ReviewProvider } from './context/ReviewContext'
import { AuthProvider } from './context/AuthContext'

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const carouselRef = useRef(null)

  const slides = [
    { id: 1, color: 'from-red-400 to-pink-500', title: 'Summer Collection', subtitle: 'Discover vibrant colors' },
    { id: 2, color: 'from-blue-400 to-cyan-500', title: 'Premium Quality', subtitle: 'Crafted with precision' },
    { id: 3, color: 'from-purple-400 to-indigo-500', title: 'Limited Edition', subtitle: 'Exclusive designs' },
    { id: 4, color: 'from-emerald-400 to-teal-500', title: 'New Arrivals', subtitle: 'Fresh stock in' },
  ]

  // Auto-change slides
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  // Handle mouse drag
  const handleMouseDown = (e) => {
    setIsDragging(true)
    setStartX(e.clientX)
  }

  const handleMouseMove = (e) => {
    if (!isDragging) return
  }

  const handleMouseUp = (e) => {
    setIsDragging(false)
    const diff = startX - e.clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setCurrentSlide((prev) => (prev + 1) % slides.length)
      } else {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
      }
    }
  }

  // Handle touch drag for touchpad/mobile
  const handleTouchStart = (e) => {
    setIsDragging(true)
    setStartX(e.touches[0].clientX)
  }

  const handleTouchEnd = (e) => {
    setIsDragging(false)
    const endX = e.changedTouches[0].clientX
    const diff = startX - endX
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setCurrentSlide((prev) => (prev + 1) % slides.length)
      } else {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
      }
    }
  }
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ReviewProvider>
            <Router>
          <Navbar />
          <Routes>
        <Route path="/" element={
          <div className="bg-white">
            {/* Hero Section */}
            <div className="pt-20 relative h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black overflow-hidden flex items-center">
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: 'url(data:image/svg+xml,<svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><g fill="%23ffffff" fill-opacity="0.1"><path d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/></g></g></svg>)'
              }}></div>
              <div className="relative max-w-7xl mx-auto px-6 text-center">
                <h1 className="text-7xl font-bold text-white mb-6">Welcome to HOD</h1>
                <p className="text-2xl text-gray-300 font-light mb-8">House of Drip - Premium Fashion Redefined</p>
                <button onClick={() => alert('Explore our collection!')} className="bg-white text-black px-10 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl">
                  Explore Collection
                </button>
              </div>
            </div>

            {/* Featured Products Section */}
            <div className="w-full bg-gradient-to-r from-gray-50 to-gray-100 py-24 px-6">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-5xl font-bold mb-4 text-gray-900">Featured Collection</h2>
                <p className="text-lg text-gray-600 mb-12">Discover our most coveted pieces</p>
                <button onClick={() => alert('Welcome to our Featured Products section!')} className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors duration-200 font-semibold">Shop Now</button>
              </div>
            </div>

            {/* Two Column Section */}
            <div className="h-5"></div>
            <div className="px-1.25">
              <div className="grid grid-cols-2 gap-5">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl h-96 w-full flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <div className="text-center px-6">
                    <h3 className="text-4xl font-bold mb-2 text-gray-900">New Arrivals</h3>
                    <p className="text-lg text-gray-700 mb-4">Fresh collection just landed</p>
                    <button onClick={() => alert('Exploring New Arrivals...')} className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors">Explore</button>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl h-96 w-full flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <div className="text-center px-6">
                    <h3 className="text-4xl font-bold mb-2 text-gray-900">Best Sellers</h3>
                    <p className="text-lg text-gray-700 mb-4">Customer favorites</p>
                    <button onClick={() => alert('Browsing Best Sellers...')} className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors">Shop</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Two Column Section */}
            <div className="h-5"></div>
            <div className="px-1.25">
              <div className="grid grid-cols-2 gap-5">
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl h-96 w-full flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <div className="text-center px-6">
                    <h3 className="text-4xl font-bold mb-2 text-gray-900">Exclusive Deals</h3>
                    <p className="text-lg text-gray-700 mb-4">Limited time offers</p>
                    <button onClick={() => alert('Checking Exclusive Deals...')} className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors">Grab Now</button>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl h-96 w-full flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <div className="text-center px-6">
                    <h3 className="text-4xl font-bold mb-2 text-gray-900">Gift Cards</h3>
                    <p className="text-lg text-gray-700 mb-4">Perfect for any occasion</p>
                    <button onClick={() => alert('Purchasing Gift Cards...')} className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors">Buy Now</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-5"></div>
            <div className="px-1.25">
              <div 
                ref={carouselRef}
                className="relative w-full h-screen rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {/* Slides */}
                {slides.map((slide, index) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 bg-gradient-to-r ${slide.color} flex items-center justify-center transition-opacity duration-1000 rounded-2xl ${
                      index === currentSlide ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="text-center text-white">
                      <h2 className="text-6xl font-bold mb-4">{slide.title}</h2>
                      <p className="text-2xl font-light">{slide.subtitle}</p>
                    </div>
                  </div>
                ))}

                {/* Navigation Dots with Glassmorphism */}
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        index === currentSlide ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>

                {/* Arrow Navigation with Glassmorphism */}
                <button
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white p-3 rounded-full transition-all border border-white/30"
                >
                  ←
                </button>
                <button
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                  className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white p-3 rounded-full transition-all border border-white/30"
                >
                  →
                </button>
              </div>
            </div>

            {/* Why Choose Us Section */}
            <div className="w-full bg-gray-50 py-24 px-6">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-5xl font-bold text-gray-900 mb-4">Why Choose HOD?</h2>
                <p className="text-gray-600 text-lg mb-16">Excellence in every detail</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-all text-center">
                    <div className="text-5xl mb-4">⭐</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Premium Quality</h3>
                    <p className="text-gray-600">Crafted with the finest materials and attention to detail</p>
                  </div>
                  <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-all text-center">
                    <div className="text-5xl mb-4">🚀</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Fast Shipping</h3>
                    <p className="text-gray-600">Quick and reliable delivery to your doorstep</p>
                  </div>
                  <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-all text-center">
                    <div className="text-5xl mb-4">💝</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Easy Returns</h3>
                    <p className="text-gray-600">Hassle-free returns within 30 days</p>
                  </div>
                  <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-all text-center">
                    <div className="text-5xl mb-4">🛡️</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Secure Checkout</h3>
                    <p className="text-gray-600">Safe and encrypted payment processing</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonials Section */}
            <div className="max-w-7xl mx-auto px-6 py-24">
              <h2 className="text-5xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
              <p className="text-gray-600 text-lg mb-16">Real stories from real people</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-all">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => <span key={i} className="text-yellow-400">★</span>)}
                  </div>
                  <p className="text-gray-700 mb-6 text-lg">"The quality is amazing! I get compliments every time I wear my pieces from HOD."</p>
                  <p className="font-bold text-gray-900">Sarah Johnson</p>
                  <p className="text-gray-600 text-sm">Verified Buyer</p>
                </div>
                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-all">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => <span key={i} className="text-yellow-400">★</span>)}
                  </div>
                  <p className="text-gray-700 mb-6 text-lg">"Fast shipping and excellent customer service. Highly recommended!"</p>
                  <p className="font-bold text-gray-900">Michael Chen</p>
                  <p className="text-gray-600 text-sm">Verified Buyer</p>
                </div>
                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-all">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => <span key={i} className="text-yellow-400">★</span>)}
                  </div>
                  <p className="text-gray-700 mb-6 text-lg">"Perfect fit, beautiful design, and great pricing. Will definitely buy again!"</p>
                  <p className="font-bold text-gray-900">Emma Davis</p>
                  <p className="text-gray-600 text-sm">Verified Buyer</p>
                </div>
              </div>
            </div>

            {/* CTA Section */}
            <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-24 px-6">
              <div className="max-w-4xl mx-auto text-center">
                <h2 className="text-5xl font-bold text-white mb-6">Ready to Elevate Your Style?</h2>
                <p className="text-xl text-gray-300 mb-8">Explore our latest collections and find your perfect look</p>
                <Link to="/store" className="inline-block bg-white text-black px-12 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg">
                  Start Shopping
                </Link>
              </div>
            </div>

            {/* Newsletter Section */}
            <div className="max-w-2xl mx-auto px-6 py-24">
              <h2 className="text-4xl font-bold text-gray-900 mb-4 text-center">Stay Updated</h2>
              <p className="text-gray-600 text-lg mb-8 text-center">Get exclusive offers and new arrivals delivered to your inbox</p>
              
              <div className="flex gap-3">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
                />
                <button className="bg-black text-white px-8 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        } />
        <Route path="/store" element={<Store />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/about" element={<About />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/search" element={<Search />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Admin Routes - Protected */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin={false}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute requireAdmin={false}>
              <AdminProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/add"
          element={
            <ProtectedRoute requireAdmin={false}>
              <AdminProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/:id"
          element={
            <ProtectedRoute requireAdmin={false}>
              <AdminProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute requireAdmin={false}>
              <AdminOrders />
            </ProtectedRoute>
          }
        />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      </Router>
          </ReviewProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}
