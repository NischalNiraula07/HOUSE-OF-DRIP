import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { siteContentAPI } from '../services/api'

export default function Home() {
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const carouselRef = useRef(null)
  const [siteContent, setSiteContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const slides = [
    { id: 1, color: 'from-red-400 to-pink-500', title: 'Summer Collection', subtitle: 'Discover vibrant colors' },
    { id: 2, color: 'from-blue-400 to-cyan-500', title: 'Premium Quality', subtitle: 'Crafted with precision' },
    { id: 3, color: 'from-purple-400 to-indigo-500', title: 'Limited Edition', subtitle: 'Exclusive designs' },
    { id: 4, color: 'from-emerald-400 to-teal-500', title: 'New Arrivals', subtitle: 'Fresh stock in' },
  ]

  // Load dynamic content from API
  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await siteContentAPI.getAll()
        setSiteContent(response.data)
      } catch (err) {
        console.error('Error loading site content:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadContent()
  }, [])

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
    <div className="bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-900">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading content...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="pt-20 bg-gradient-to-br from-gray-900 via-gray-800 to-black dark:from-gray-950 dark:via-gray-900 dark:to-gray-900 h-screen flex items-center justify-center">
          <div className="text-center text-white">
            <p className="text-xl mb-4">Failed to load content</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {!loading && !error && siteContent && (
        <>
          {/* Hero Section with Dynamic Content */}
          <div className="pt-20 relative h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black dark:from-gray-950 dark:via-gray-900 dark:to-black overflow-hidden flex items-center">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  'url(data:image/svg+xml,<svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><g fill="%23ffffff" fill-opacity="0.1"><path d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/></g></g></svg>)',
              }}
            ></div>
            <div className="relative max-w-7xl mx-auto px-6 text-center">
              <h1 className="text-7xl font-bold text-white mb-6">{siteContent.hero.title}</h1>
              <p className="text-2xl text-gray-300 dark:text-gray-400 font-light mb-8">{siteContent.hero.subtitle}</p>
              <button
                onClick={() => navigate(siteContent.hero.ctaLink)}

            className="bg-white text-black dark:bg-blue-600 dark:text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 dark:hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
          >
            {siteContent.hero.ctaText}
          </button>
        </div>
      </div>

      {/* Featured Products Section */}
      <div className="w-full bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 py-24 px-6 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-4 text-gray-900 dark:text-white">Featured Collection</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-12">Discover our most coveted pieces</p>
          <button
            onClick={() => navigate('/store')}
            className="bg-black dark:bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-gray-800 dark:hover:bg-blue-700 transition-colors duration-200 font-semibold"
          >
            Shop Now
          </button>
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
              <button
                onClick={() => navigate('/store?sort=new')}
                className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Explore
              </button>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl h-96 w-full flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="text-center px-6">
              <h3 className="text-4xl font-bold mb-2 text-gray-900">Best Sellers</h3>
              <p className="text-lg text-gray-700 mb-4">Customer favorites</p>
              <button
                onClick={() => navigate('/store?sort=popular')}
                className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Shop
              </button>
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
              <button
                onClick={() => navigate('/store?sort=deals')}
                className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Grab Now
              </button>
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl h-96 w-full flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="text-center px-6">
              <h3 className="text-4xl font-bold mb-2 text-gray-900">Summer Vibes</h3>
              <p className="text-lg text-gray-700 mb-4">Seasonal essentials</p>
              <button
                onClick={() => navigate('/store?category=summer')}
                className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Discover
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* About Section with Dynamic Content */}
      <div className="w-full bg-gray-900 text-white py-24 px-6 mt-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-6">{siteContent.about.title}</h2>
          <p className="text-lg text-gray-300 mb-4 leading-relaxed">{siteContent.about.description}</p>
          <p className="text-lg text-gray-400 italic">{siteContent.about.mission}</p>
        </div>
      </div>

      {/* Spacer */}
      <div className="h-5"></div>
        </>
      )}
    </div>
  )
}
