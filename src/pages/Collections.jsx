import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Collections() {
  const [hoveredCollection, setHoveredCollection] = useState(null)

  const collections = [
    {
      id: 1,
      name: 'Summer Vibes',
      description: 'Light and breezy collection for warm days',
      gradient: 'from-yellow-400 to-orange-500',
      image: '☀️',
      products: 24,
      color: 'text-amber-600'
    },
    {
      id: 2,
      name: 'Urban Street',
      description: 'Bold and edgy streetwear essentials',
      gradient: 'from-gray-800 to-black',
      image: '🏙️',
      products: 32,
      color: 'text-gray-700'
    },
    {
      id: 3,
      name: 'Minimalist Core',
      description: 'Simple elegance for everyday wear',
      gradient: 'from-slate-100 to-gray-300',
      image: '⚫',
      products: 18,
      color: 'text-gray-800'
    },
    {
      id: 4,
      name: 'Premium Denim',
      description: 'Timeless denim crafted to perfection',
      gradient: 'from-blue-600 to-indigo-700',
      image: '👖',
      products: 28,
      color: 'text-blue-700'
    },
    {
      id: 5,
      name: 'Luxury Jackets',
      description: 'Statement pieces that turn heads',
      gradient: 'from-purple-500 to-pink-500',
      image: '🧥',
      products: 16,
      color: 'text-purple-600'
    },
    {
      id: 6,
      name: 'Seasonal Drops',
      description: 'Limited edition seasonal releases',
      gradient: 'from-emerald-400 to-teal-600',
      image: '✨',
      products: 12,
      color: 'text-emerald-600'
    },
  ]

  const features = [
    {
      icon: '🎯',
      title: 'Curated Selection',
      description: 'Hand-picked items from the finest designers'
    },
    {
      icon: '⚡',
      title: 'Premium Quality',
      description: 'Crafted with attention to every detail'
    },
    {
      icon: '🌍',
      title: 'Sustainable',
      description: 'Eco-conscious production methods'
    },
    {
      icon: '💎',
      title: 'Exclusive Access',
      description: 'Limited editions and early releases'
    },
  ]

  return (
    <div className="pt-20 bg-white">
      {/* Hero Section */}
      <div className="relative w-full h-96 overflow-hidden bg-gradient-to-r from-gray-900 via-gray-800 to-black">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'url(data:image/svg+xml,<svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><g fill="%23ffffff" fill-opacity="0.1"><path d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/></g></g></svg>)'
        }}></div>
        <div className="relative h-full flex items-center justify-center text-center px-6">
          <div>
            <h1 className="text-6xl font-bold text-white mb-4">Collections</h1>
            <p className="text-2xl text-gray-300 font-light">Explore our carefully curated collections</p>
          </div>
        </div>
      </div>

      {/* Collections Grid */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl font-bold mb-4 text-gray-900">Featured Collections</h2>
        <p className="text-gray-600 text-lg mb-16">Discover styles that match your personality</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              to="/store"
              onMouseEnter={() => setHoveredCollection(collection.id)}
              onMouseLeave={() => setHoveredCollection(null)}
              className="group cursor-pointer"
            >
              <div className={`relative bg-gradient-to-br ${collection.gradient} rounded-3xl h-64 overflow-hidden shadow-lg transition-all duration-300 hover:shadow-2xl ${
                hoveredCollection === collection.id ? 'scale-105' : ''
              }`}>
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>

                {/* Content */}
                <div className="relative h-full flex flex-col justify-between p-8">
                  <div className="text-6xl mb-4 transform transition-transform group-hover:scale-110 duration-300">
                    {collection.image}
                  </div>
                  
                  <div>
                    <h3 className="text-3xl font-bold text-white mb-2">{collection.name}</h3>
                    <p className="text-white/80 text-sm mb-4">{collection.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-white text-sm font-semibold">{collection.products} products</span>
                      <span className="text-white/60 text-2xl group-hover:translate-x-2 transition-transform">→</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="w-full bg-gray-50 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Our Collections</h2>
          <p className="text-gray-600 text-lg mb-16">Experience fashion like never before</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 border border-gray-200 hover:border-gray-400 hover:shadow-lg transition-all duration-300"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-white mb-6">Ready to Explore?</h2>
          <p className="text-xl text-gray-300 mb-8">Visit our store and discover your next favorite piece</p>
          <Link
            to="/store"
            className="inline-block bg-white text-black px-12 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors duration-300 shadow-lg hover:shadow-xl"
          >
            Shop Now
          </Link>
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="w-full py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Stay Updated</h2>
          <p className="text-gray-600 text-lg mb-8">Get exclusive access to new collections and special offers</p>
          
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
    </div>
  )
}
