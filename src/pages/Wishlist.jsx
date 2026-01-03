import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { WishlistContext } from '../context/WishlistContext'
import { CartContext } from '../context/CartContext'

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useContext(WishlistContext)
  const { addToCart } = useContext(CartContext)

  const handleAddToCart = (product) => {
    addToCart(product)
    removeFromWishlist(product.id)
  }

  return (
    <div className="pt-20 pb-12">
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-2">My Wishlist</h1>
          <p className="text-gray-300">{wishlist.length} items saved</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {wishlist.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">Add items to your wishlist to save them for later</p>
            <Link
              to="/store"
              className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((product) => (
              <div
                key={product.id}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:scale-105 duration-300"
              >
                <Link to={`/product/${product.id}`} className="block">
                  <div className="bg-gradient-to-br from-blue-400 to-purple-500 h-64 flex items-center justify-center text-7xl hover:scale-110 transition-transform">
                    {product.image}
                  </div>
                </Link>
                <div className="p-6">
                  <Link to={`/product/${product.id}`} className="block">
                    <h3 className="text-xl font-bold mb-2 hover:text-blue-600 transition-colors">{product.name}</h3>
                  </Link>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-yellow-400">★</span>
                    <span className="text-sm font-semibold">{product.rating}</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-black">${product.price}</span>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-colors font-semibold text-sm"
                    >
                      Move to Cart
                    </button>
                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      className="w-full bg-red-500/20 text-red-600 py-2 rounded-lg hover:bg-red-500/30 transition-colors font-semibold text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
