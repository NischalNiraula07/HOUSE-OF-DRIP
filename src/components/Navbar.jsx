import { useState, useContext, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CartContext } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'
import LanguageSelector from './LanguageSelector'

export default function Navbar() {
  const { t } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [cartHighlight, setCartHighlight] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const { cart, removeFromCart } = useContext(CartContext)
  const { user, logout } = useAuth()
  const cartBtnRef = useRef(null)
  const cartPopupRef = useRef(null)
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput)}`)
      setSearchInput('')
    }
  }

  // Close cart popup when clicking outside
  // Animate cart popup open/close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        cartPopupRef.current &&
        !cartPopupRef.current.contains(event.target) &&
        cartBtnRef.current &&
        !cartBtnRef.current.contains(event.target)
      ) {
        setCartOpen(false)
      }
    }
    if (cartOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    } else {
      document.removeEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [cartOpen])

  // Highlight cart when it updates
  const prevCartLength = useRef(cart.length)
  useEffect(() => {
    if (cart.length > prevCartLength.current) {
      setCartHighlight(true)
      setCartOpen(true)
      setTimeout(() => setCartHighlight(false), 600)
    }
    prevCartLength.current = cart.length
  }, [cart.length])

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="text-xl font-semibold text-black dark:text-white">
            HOD
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex gap-8">
            <Link to="/store" className="text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">{t('navbar.store')}</Link>
            <Link to="/collections" className="text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">{t('navbar.collections')}</Link>
            <Link to="/about" className="text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">{t('navbar.about')}</Link>
            <Link to="/contact" className="text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition">{t('navbar.contact')}</Link>
          </div>

          {/* Icons */}
          <div className="flex items-center gap-4">
            <form onSubmit={handleSearch} className="hidden md:flex items-center bg-white/10 border border-white/20 rounded-lg px-3 py-1.5">
              <input
                type="text"
                placeholder={t('navbar.search')}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="bg-transparent text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none text-sm w-32"
              />
              <button type="submit" className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white ml-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>
            <Link to="/search" className="md:hidden text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>
            <Link to="/wishlist" className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </Link>
            <LanguageSelector />
            <ThemeToggle />
            {user ? (
              <div className="relative group">
                <button className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-gray-200/70 dark:border-gray-700/70 rounded-lg shadow-lg z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <p className="font-semibold text-sm text-gray-800 dark:text-white">{user.name || user.email}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                  </div>
                  <Link
                    to="/admin"
                    className="block w-full text-left px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    {t('navbar.admin')}
                  </Link>
                  <button
                    onClick={() => {
                      logout()
                      navigate('/')
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-black dark:hover:text-white border-t border-gray-200 dark:border-gray-700"
                  >
                    {t('navbar.logout')}
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}
            <div className="relative">
              <button
                ref={cartBtnRef}
                className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white relative"
                onClick={() => setCartOpen((open) => !open)}
                aria-label="Open cart"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{cart.length}</span>
              </button>
              {/* Cart Dropdown Popup */}
              {cartOpen && (
                <div
                  ref={cartPopupRef}
                  className={`absolute right-0 mt-2 w-80 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-gray-200/70 dark:border-gray-700/70 rounded-2xl shadow-2xl z-50 p-4 transition-all duration-300 ${cartHighlight ? 'ring-2 ring-blue-400 dark:ring-blue-500 scale-105' : 'scale-100'} animate-slideDown`}
                  style={{ minHeight: '80px' }}
                >
                  <h4 className="font-bold text-lg mb-2 text-black dark:text-white">Cart</h4>
                  {cart.length === 0 ? (
                    <div className="text-gray-500 dark:text-gray-400 text-sm py-6 text-center">Your cart is empty.</div>
                  ) : (
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700 max-h-56 overflow-y-auto">
                      {cart.map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between py-2">
                          <div>
                            <span className="font-semibold text-black dark:text-white">{item.name}</span>
                            <span className="ml-2 text-gray-500 dark:text-gray-400 text-xs">${item.price}</span>
                          </div>
                          <button
                            className="text-xs text-red-500 dark:text-red-400 hover:underline ml-2"
                            onClick={() => removeFromCart(idx)}
                          >Remove</button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {cart.length > 0 && (
                    <>
                      <div className="mt-4 flex justify-between items-center mb-4">
                        <span className="font-bold">Total:</span>
                        <span className="font-bold">${cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)}</span>
                      </div>
                      <Link
                        to="/cart"
                        className="w-full block bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-colors text-center font-semibold text-sm"
                      >
                        View Full Cart
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200/50 dark:border-gray-700/50 bg-white dark:bg-gray-900">
            <div className="px-6 py-4 space-y-3">
              <Link to="/store" className="block text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white">Store</Link>
              <Link to="/collections" className="block text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white">Collections</Link>
              <Link to="/about" className="block text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white">About</Link>
            </div>
          </div>
        )}
      </div> 
    </nav>
  )
}
