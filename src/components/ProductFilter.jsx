import { useState } from 'react'

export default function ProductFilter({
  onFilterChange,
  categories = ['all', 'tshirts', 'hoodies', 'jackets', 'pants', 'accessories'],
  priceMax = 200
}) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [priceRange, setPriceRange] = useState([0, priceMax])
  const [sortBy, setSortBy] = useState('popular')
  const [showFilters, setShowFilters] = useState(true)

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    onFilterChange({ 
      category, 
      priceRange, 
      sortBy 
    })
  }

  const handlePriceChange = (e) => {
    const newPrice = [priceRange[0], parseInt(e.target.value)]
    setPriceRange(newPrice)
    onFilterChange({ 
      category: selectedCategory, 
      priceRange: newPrice, 
      sortBy 
    })
  }

  const handleSortChange = (e) => {
    const newSort = e.target.value
    setSortBy(newSort)
    onFilterChange({ 
      category: selectedCategory, 
      priceRange, 
      sortBy: newSort 
    })
  }

  const resetFilters = () => {
    setSelectedCategory('all')
    setPriceRange([0, priceMax])
    setSortBy('popular')
    onFilterChange({ 
      category: 'all', 
      priceRange: [0, priceMax], 
      sortBy: 'popular' 
    })
  }

  return (
    <div className="relative isolate w-full min-w-0 space-y-4">
      {/* Filter Toggle Button (Mobile) */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="lg:hidden w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold flex items-center justify-between"
      >
        <span>Filters</span>
        <svg className={`w-5 h-5 transition-transform ${showFilters ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </button>

      {/* Filters Container */}
      <div className={`${showFilters ? 'block' : 'hidden'} lg:block space-y-4`}>
        {/* Category Filter */}
        <div className="relative z-10 isolate overflow-hidden bg-[#fff] border border-[#e4dcd4] p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-black">Category</h3>
            <button
              onClick={resetFilters}
              className="text-xs text-gray-600 hover:text-black transition-colors font-semibold"
            >
              Reset
            </button>
          </div>
          <div className="space-y-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`w-full text-left px-4 py-2 rounded-lg transition-all capitalize font-medium ${
                  selectedCategory === cat
                    ? 'bg-[#7b1e1e] text-white'
                    : 'bg-[#f6f0ea] text-[#1e1a1a] hover:bg-[#e4dcd4]'
                }`}
              >
                {cat === 'all' ? 'All Products' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="relative z-10 isolate bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-xl font-bold mb-4 text-black">Price Range</h3>
          <div className="space-y-4">
            <input
              type="range"
              min="0"
              max={priceMax}
              value={priceRange[1]}
              onChange={handlePriceChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">
                ${priceRange[0]}
              </span>
              <span className="text-sm font-semibold text-gray-700">
                ${priceRange[1]}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-lg h-1">
              <div 
                className="bg-blue-500 h-1 rounded-lg" 
                style={{ width: `${(priceRange[1] / priceMax) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Sort Filter */}
        <div className="relative z-10 isolate bg-[#fff] border border-[#e4dcd4] p-4">
          <h3 className="text-xl font-bold mb-4 text-black">Sort By</h3>
          <select
            value={sortBy}
            onChange={handleSortChange}
            className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-blue-400 font-medium"
          >
            <option value="popular">Most Popular</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest First</option>
          </select>
        </div>

        {/* Filter Stats */}
        <div className="bg-[#fff] border border-[#e4dcd4] p-5">
          <p className="text-sm text-blue-700">
            <strong>Active Filters:</strong> {selectedCategory !== 'all' && `${selectedCategory}, `}
            ${priceRange[0]} - ${priceRange[1]}
          </p>
        </div>
      </div>
    </div>
  )
}
