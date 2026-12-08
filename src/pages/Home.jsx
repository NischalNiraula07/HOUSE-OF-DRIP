import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { siteContentAPI } from '../services/api'

// Default slides for carousel fallback
const defaultSlides = [
  { id: 1, title: 'Summer Collection', subtitle: 'Discover vibrant colors' },
  { id: 2, title: 'Premium Quality', subtitle: 'Crafted with precision' },
  { id: 3, title: 'Limited Edition', subtitle: 'Exclusive designs' },
  { id: 4, title: 'New Arrivals', subtitle: 'Fresh stock in' },
]

// Default site content for fallback
const defaultSiteContent = {
  hero: { title: 'Welcome to House of Drip' },
  about: { title: 'About Us', description: 'Premium streetwear for those who dare to stand out', mission: 'To empower individuals through premium, sustainable streetwear' }
}

export default function Home() {
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const carouselRef = useRef(null)
  const [siteContent, setSiteContent] = useState(defaultSiteContent)
  const [loading, setLoading] = useState(true)

  // Load dynamic content from API
  useEffect(() => {
    const loadContent = async () => {
      setLoading(true)
      const response = await siteContentAPI.getAll()
      const apiData = response.data || response
      const isOffline = response.meta?.offline || response.offline || false
      // Update with API data or keep defaults
      setSiteContent(prev => ({
        ...prev,
        ...apiData,
        offline: isOffline
      }))
      setLoading(false)
    }

    loadContent().catch(() => {
      // API failed, use defaults - don't set error state
      setSiteContent(prev => ({ ...prev, offline: true }))
      setLoading(false)
    })
  }, [])

  // Auto-change slides with play/pause support
  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % defaultSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [defaultSlides.length, isPlaying])

  // Handle mouse drag
  const handleMouseDown = (e) => {
    setIsDragging(true)
    setStartX(e.clientX)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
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
        setCurrentSlide((prev) => (prev + 1) % defaultSlides.length)
      } else {
        setCurrentSlide((prev) => (prev - 1 + defaultSlides.length) % defaultSlides.length)
      }
    }
  }

  const togglePlayPause = () => {
    setIsPlaying(prev => !prev)
  }

  const scrollToSlide = (index) => {
    const carousel = carouselRef.current
    if (carousel) {
      const slideWidth = carousel.querySelector('.carousel-slide')?.offsetWidth || 480
      const scrollPosition = index * (slideWidth + 16)
      carousel.scrollTo({
        left: scrollPosition,
        behavior: 'smooth'
      })
      setCurrentSlide(index)
    }
  }

  // Dots for pagination
  const dots = defaultSlides.map((_, i) => i)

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

      {/* Offline Indicator - Show when using fallback data */}
      {siteContent?.offline && !loading && (
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-black dark:from-gray-950 dark:via-gray-900 dark:to-black">
          <div className="text-center text-white py-8">
            <p className="text-sm opacity-70">Offline mode - displaying default content</p>
          </div>
        </div>
      )}

      {/* Content - always show carousel with fallback data */}
      {!loading && (
        <>
          {/* Apple-style Peek Carousel - Hero Section */}
          <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 dark:from-gray-950 dark:to-gray-900 py-16 px-6">
            <div className="max-w-7xl mx-auto">
              <h1 className="font-serif text-5xl md:text-6xl font-bold text-white mb-8 text-center leading-tight">
                {siteContent.hero?.title || 'Welcome'}
              </h1>

              {/* Carousel Wrapper */}
              <div className="carousel-wrapper">
                <div
                  ref={carouselRef}
                  className="carousel-track"
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  onScroll={() => {
                    const carousel = carouselRef.current
                    if (carousel) {
                      const slideWidth = carousel.querySelector('.carousel-slide')?.offsetWidth || 480
                      const newIndex = Math.max(0, Math.min(
                        defaultSlides.length - 1,
                        Math.round(carousel.scrollLeft / (slideWidth + 16))
                      ))
                      setCurrentSlide(newIndex)
                    }
                  }}
                >
                  {defaultSlides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="carousel-slide"
                      style={{
                        opacity: index === currentSlide ? 1 : index === currentSlide - 1 || index === currentSlide + 1 ? 0.5 : 0.3,
                        transform: `scale(${index === currentSlide ? 1 : 0.95})`
                      }}
                    >
                      <div className="slide-header">Featured</div>
                      <div className="slide-content">
                        <div className="slide-title">{slide.title}</div>
                        <p className="text-gray-300 mb-4">{slide.subtitle}</p>
                        <button
                          onClick={() => navigate('/store')}
                          className="cta-btn"
                        >
                          Shop Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Carousel Controls */}
                <div className="carousel-controls">
                  <div className="pagination-dots">
                    {dots.map((dot) => (
                      <button
                        key={dot}
                        className={`dot ${dot === currentSlide ? 'active' : ''}`}
                        onClick={() => scrollToSlide(dot)}
                      />
                    ))}
                  </div>
                  <button
                    onClick={togglePlayPause}
                    className="play-pause-btn"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? '❚❚' : '▶'}
                  </button>
                </div>
              </div>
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

          {/* Second Two Column Section */}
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
              <h2 className="text-5xl font-bold mb-6">{siteContent.about?.title || 'About Us'}</h2>
              <p className="text-lg text-gray-300 mb-4 leading-relaxed">{siteContent.about?.description || 'Premium streetwear for those who dare to stand out'}</p>
              <p className="text-lg text-gray-400 italic">{siteContent.about?.mission || 'To empower individuals through premium, sustainable streetwear'}</p>
            </div>
          </div>

          {/* Spacer */}
          <div className="h-5"></div>
        </>
      )}
    </div>
  )
}