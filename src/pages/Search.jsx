import { useState, useContext, useEffect } from 'react'
import { CartContext } from '../context/CartContext'
import { Link, useSearchParams } from 'react-router-dom'
import { productAPI } from '../services/api'

export default function Search() {
  const { addToCart } = useContext(CartContext)
  const [searchParams] = useSearchParams()
  const queryParam = searchParams.get('q') || ''
  
  const [searchQuery, setSearchQuery] = useState(queryParam)
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 500,
    category: 'all',
    sortBy: 'popular',
    minRating: 0,
    inStock: false
  })
  
  const [toast, setToast] = useState(null)
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState(['jeans', 'jackets', 'shirts', 'accessories'])

  // Fetch products based on filters and search
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        
        const params = {
          search: searchQuery || queryParam,
          category: filters.category !== 'all' ? filters.category : undefined,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          sortBy: filters.sortBy,
          minRating: filters.minRating > 0 ? filters.minRating : undefined,
          inStock: filters.inStock ? 'true' : undefined
        }

        // Remove undefined values
        Object.keys(params).forEach(key => params[key] === undefined && delete params[key])

        const response = await productAPI.getAll(params)
        setFilteredProducts(response.data || [])
        
        // Extract unique categories
        const cats = [...new Set((response.data || []).map((p) => p.category))].sort()
        if (cats.length > 0) {
          setCategories(['all', ...cats])
        }
      } catch (error) {
        console.error('Failed to fetch products:', error)
        setFilteredProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [searchQuery, filters, queryParam])

  const handleAddToCart = (product) => {
    addToCart(product)
    setToast(`${product.name} added to cart!`)
    setTimeout(() => setToast(null), 1500)
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const resetFilters = () => {
    setFilters({
      minPrice: 0,
      maxPrice: 500,
      category: 'all',
      sortBy: 'popular',
      minRating: 0,
      inStock: false
    })
    setSearchQuery('')
  }

  const ratingOptions = [
    { value: 0, label: 'All Ratings' },
    { value: 3, label: '3★ & up' },
    { value: 4, label: '4★ & up' },
    { value: 4.5, label: '4.5★ & up' }
  ]

  const sortOptions = [
    { value: 'popular', label: 'Most Popular' },
    { value: 'newest', label: 'Newest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' }
  ]

  return (
    <div className="pt-20 pb-12 bg-gradient-to-b from-white to-gray-50">
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-black text-white px-6 py-3 rounded-full shadow-lg animate-fadeIn">
          {toast}
        </div>
      )}
      
      {/* Hero */}
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-12 px-6 border-b border-gray-700">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">
            {searchQuery ? `Search: "${searchQuery}"` : 'Browse Products'}
          </h1>
          <div className="relative">
            <input
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 rounded-lg bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 backdrop-blur"
            />
            <svg className="absolute right-6 top-4 w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 space-y-4">
              {/* Reset Button */}
              <button
                onClick={resetFilters}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm"
              >
                Reset Filters
              </button>

              {/* Category Filter */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                  <span className="text-lg">🏷️</span>
                  <span className="ml-2">Category</span>
                </h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        checked={filters.category === cat}
                        onChange={() => handleFilterChange('category', cat)}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      <span className="ml-2 text-gray-700 capitalize text-sm">
                        {cat === 'all' ? 'All Products' : cat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                  <span className="text-lg">💰</span>
                  <span className="ml-2">Price</span>
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-600 font-semibold">Min: ${filters.minPrice}</label>
                    <input
                      type="range"
                      min="0"
                      max="500"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 font-semibold">Max: ${filters.maxPrice}</label>
                    <input
                      type="range"
                      min="0"
                      max="500"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Rating Filter */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                  <span className="text-lg">⭐</span>
                  <span className="ml-2">Rating</span>
                </h3>
                <div className="space-y-2">
                  {ratingOptions.map((opt) => (
                    <label key={opt.value} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        checked={filters.minRating === opt.value}
                        onChange={() => handleFilterChange('minRating', opt.value)}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      <span className="ml-2 text-gray-700 text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Stock Filter */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStock}
                    onChange={(e) => handleFilterChange('inStock', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="ml-2 text-gray-700 font-medium text-sm">In Stock Only</span>
                </label>
              </div>

              {/* Sort By */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                  <span className="text-lg">🔄</span>
                  <span className="ml-2">Sort</span>
                </h3>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  {sortOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Active Filters Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-700 font-semibold">
                  📊 Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-4">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
                <button
                  onClick={resetFilters}
                  className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow group"
                  >
                    {/* Product Image */}
                    <Link to={`/products/${product._id}`} className="block relative overflow-hidden bg-gray-100 h-56">
                      <div className="w-full h-full flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-300">
                        {product.image || '👕'}
                      </div>
                      {product.stock === 0 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white font-bold text-lg">Out of Stock</span>
                        </div>
                      )}
                    </Link>

                    {/* Product Info */}
                    <div className="p-4">
                      <Link
                        to={`/products/${product._id}`}
                        className="block font-bold text-gray-900 hover:text-blue-600 transition-colors mb-2 line-clamp-2"
                      >
                        {product.name}
                      </Link>

                      {/* Description */}
                      <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                        {product.description}
                      </p>

                      {/* Rating */}
                      {product.rating > 0 && (
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-yellow-400">★</span>
                          <span className="font-semibold text-gray-900 text-sm">
                            {product.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-gray-600">
                            ({product.reviews} reviews)
                          </span>
                        </div>
                      )}

                      {/* Price & Stock */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-bold text-gray-900">
                          ${product.price.toFixed(2)}
                        </span>
                        <span className={`text-xs font-semibold px-2 py-1 rounded ${
                          product.stock > 0
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.stock > 0 ? 'In Stock' : 'Out'}
                        </span>
                      </div>

                      {/* Add to Cart */}
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                        className={`w-full py-2 rounded-lg font-semibold transition-colors text-sm ${
                          product.stock > 0
                            ? 'bg-black text-white hover:bg-gray-800'
                            : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        }`}
                      >
                        {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
