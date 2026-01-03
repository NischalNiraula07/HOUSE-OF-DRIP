import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import ProductFilter from '../components/ProductFilter'
import { productAPI } from '../services/api'

export default function Store() {
  const { cart, addToCart, removeFromCart } = useContext(CartContext)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCart, setShowCart] = useState(false)
  const [toast, setToast] = useState(null)
  const [filters, setFilters] = useState({
    category: 'all',
    priceRange: [0, 500],
    sortBy: 'popular'
  })

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await productAPI.getAll()
        setProducts(response.data || [])
      } catch (error) {
        console.error('Failed to fetch products:', error)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }

  const addToCartHandler = (product) => {
    addToCart(product)
    setToast(`${product.name} added to cart!`)
    setTimeout(() => setToast(null), 3000)
  }

  const removeFromCartHandler = (index) => {
    removeFromCart(index)
  }

  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0)

  const filteredProducts = products
    .filter(p => {
      const categoryMatch = filters.category === 'all' || p.category === filters.category
      const priceMatch = p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
      return categoryMatch && priceMatch
    })
    .sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-low':
          return a.price - b.price
        case 'price-high':
          return b.price - a.price
        case 'rating':
          return b.rating - a.rating
        case 'newest':
          return b.id - a.id
        default:
          return 0
      }
    })

  return (
    <div className="pt-20 bg-white dark:bg-gray-900 transition-colors duration-300">
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-black dark:bg-gray-700 text-white px-6 py-3 rounded-full shadow-lg animate-fadeIn">
          {toast}
        </div>
      )}
      {/* Hero Section */}
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 dark:from-gray-950 dark:to-gray-900 py-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-white mb-4">Denim Collection</h1>
          <p className="text-xl text-gray-300 dark:text-gray-400">Explore our exclusive range of premium denim</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar with ProductFilter */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white/5 dark:bg-gray-800/40 backdrop-blur-md border border-white/20 dark:border-gray-700/40 rounded-2xl p-6">
              <ProductFilter 
                filters={filters}
                onFilterChange={handleFilterChange}
              />

              {/* Cart Summary */}
              <div className="mt-8 border-t border-gray-300 dark:border-gray-700 pt-6">
                <h3 className="text-lg font-bold mb-4 text-black dark:text-white">Cart ({cart.length})</h3>
                <button
                  onClick={() => setShowCart(!showCart)}
                  className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
                >
                  {showCart ? 'Hide Cart' : 'View Cart'}
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {!showCart ? (
              <>
                {/* Products Grid */}
                <div>
                  <h2 className="text-3xl font-bold mb-8">
                    {filters.category === 'all' ? 'All Denim' : filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}
                  </h2>
                  {filteredProducts.length === 0 ? (
                    <p className="text-center text-gray-600 py-12 text-lg">No products found matching your filters</p>
                  ) : loading ? (
                    <p className="text-center text-gray-600 py-12">Loading products...</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map(product => (
                      <div
                        key={product._id || product.id}
                        className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:scale-105 duration-300"
                      >
                        <Link to={`/product/${product._id || product.id}`} className="block">
                          <div className="bg-gradient-to-br from-blue-400 to-purple-500 h-64 flex items-center justify-center text-7xl hover:scale-110 transition-transform">
                            {product.image || '👕'}
                          </div>
                        </Link>
                        <div className="p-6">
                          <Link to={`/product/${product._id || product.id}`} className="block hover:text-blue-600 transition-colors">
                            <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                          </Link>
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-yellow-400">★</span>
                            <span className="text-sm font-semibold">{product.rating || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-2xl font-bold text-black">${product.price}</span>
                          </div>
                          <div className="space-y-2">
                            <button
                              onClick={() => addToCartHandler(product)}
                              className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
                            >
                              Add to Cart
                            </button>
                            <Link
                              to={`/product/${product._id || product.id}`}
                              className="block w-full bg-white/20 text-black py-2 rounded-lg hover:bg-white/30 transition-colors font-semibold text-center"
                            >
                              View Details
                            </Link>
                          </div>
                        </div>
                      </div>
                      ))}
                    </div>
                    )}
                </div>
              </>
            ) : (
              /* Cart View */
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
                <h2 className="text-3xl font-bold mb-8">Shopping Cart</h2>
                {cart.length === 0 ? (
                  <p className="text-center text-gray-600 py-12 text-lg">Your cart is empty</p>
                ) : (
                  <>
                    <div className="space-y-4 mb-8">
                      {cart.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-4xl">{item.image}</span>
                            <div>
                              <h4 className="font-bold text-gray-900">{item.name}</h4>
                              <p className="text-gray-600">${item.price}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromCartHandler(index)}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="border-t-2 border-gray-300 pt-6">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-2xl font-bold">Total:</span>
                        <span className="text-3xl font-bold text-black">${totalPrice.toFixed(2)}</span>
                      </div>
                      <Link
                        to="/checkout"
                        className="block w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700 transition-colors font-bold text-lg text-center"
                      >
                        Proceed to Checkout
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
