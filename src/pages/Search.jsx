import { useState, useContext, useEffect } from 'react'
import { CartContext } from '../context/CartContext'
import { Link, useSearchParams } from 'react-router-dom'
import { productAPI } from '../services/api'

export default function Search() {
  const { addToCart } = useContext(CartContext)
  const [searchParams] = useSearchParams()
  const queryParam = searchParams.get('q') || ''
  const [searchQuery, setSearchQuery] = useState(queryParam)
  const [priceRange, setPriceRange] = useState([0, 200])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('popular')
  const [toast, setToast] = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState(['jeans', 'jackets', 'shirts', 'accessories'])

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await productAPI.getAll()
        setAllProducts(response.data || [])
        
        // Extract unique categories
        const cats = [...new Set((response.data || []).map((p) => p.category))].sort()
        if (cats.length > 0) {
          setCategories(cats)
        }
      } catch (error) {
        console.error('Failed to fetch products:', error)
        setAllProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
    setSearchQuery(queryParam)
  }, [queryParam])

  const handleAddToCart = (product) => {
    addToCart(product)
    setToast(`${product.name} added to cart!`)
    setTimeout(() => setToast(null), 1500)
  }

  const filteredProducts = allProducts.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1]
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesPrice && matchesCategory
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price
    if (sortBy === 'price-high') return b.price - a.price
    if (sortBy === 'rating') return b.rating - a.rating
    return 0
  })

  return (
    <div className="pt-20 pb-12">
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-black text-white px-6 py-3 rounded-full shadow-lg animate-fadeIn">
          {toast}
        </div>
      )}
      {/* Hero */}
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">Search Products</h1>
          <div className="relative">
            <input
              type="text"
              placeholder="Search for denim, jackets, etc..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 rounded-lg bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <svg className="absolute right-6 top-4 w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Category Filter */}
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4 text-black">Category</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-all ${
                      selectedCategory === 'all'
                        ? 'bg-black text-white'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    All Products
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-all capitalize ${
                        selectedCategory === cat
                          ? 'bg-black text-white'
                          : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4 text-black">Price Range</h3>
                <div className="space-y-4">
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    className="w-full"
                  />
                  <div className="text-sm text-gray-600">
                    ${priceRange[0]} - ${priceRange[1]}
                  </div>
                </div>
              </div>

              {/* Sort */}
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4 text-black">Sort By</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="popular">Most Popular</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-black">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Result' : 'Results'}
              </h2>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No products found</h3>
                <p className="text-gray-500">Try adjusting your filters or search query</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product._id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:scale-105 duration-300">
                    <Link to={`/product/${product._id}`} className="block">
                      <div className="bg-gradient-to-br from-blue-400 to-purple-500 h-64 flex items-center justify-center text-7xl hover:scale-110 transition-transform">
                        {product.image}
                      </div>
                    </Link>
                    <div className="p-6">
                      <Link to={`/product/${product._id}`} className="block">
                        <h3 className="text-xl font-bold mb-2 hover:text-blue-600 transition-colors">{product.name}</h3>
                      </Link>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-yellow-400">★</span>
                        <span className="text-sm font-semibold">{product.rating}</span>
                      </div>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-2xl font-bold text-black">${product.price}</span>
                      </div>
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
                      >
                        Add to Cart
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
