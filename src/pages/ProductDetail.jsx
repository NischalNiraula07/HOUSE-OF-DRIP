import { useContext, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { WishlistContext } from '../context/WishlistContext'
import Reviews from '../components/Reviews'

const PRODUCTS = [
  { id: 1, name: 'Classic Blue Denim', price: 79.99, category: 'jeans', image: '👖', rating: 4.8, description: 'Premium quality blue denim jeans with perfect fit and comfort.', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  { id: 2, name: 'Dark Indigo Jeans', price: 89.99, category: 'jeans', image: '👖', rating: 4.5, description: 'Deep indigo denim with classic styling and durability.', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { id: 3, name: 'Slim Fit Denim', price: 84.99, category: 'jeans', image: '👖', rating: 4.9, description: 'Stylish slim fit denim perfect for a modern look.', sizes: ['XS', 'S', 'M', 'L'] },
  { id: 4, name: 'Distressed Denim', price: 94.99, category: 'jackets', image: '🧥', rating: 4.6, description: 'Trendy distressed denim jacket with vintage appeal.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 5, name: 'Light Wash Jeans', price: 74.99, category: 'jeans', image: '👖', rating: 4.4, description: 'Comfortable light wash denim for everyday wear.', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  { id: 6, name: 'Premium Denim Jacket', price: 129.99, category: 'jackets', image: '🧥', rating: 5.0, description: 'High-end denim jacket crafted with premium materials.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 7, name: 'Black Denim Jeans', price: 82.99, category: 'jeans', image: '👖', rating: 4.7, description: 'Classic black denim with timeless style.', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
  { id: 8, name: 'Raw Denim', price: 99.99, category: 'jeans', image: '👖', rating: 4.8, description: 'Authentic raw denim that develops unique character over time.', sizes: ['S', 'M', 'L', 'XL'] },
]

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useContext(CartContext)
  const { addToWishlist, removeFromWishlist, isInWishlist } = useContext(WishlistContext)
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)

  const product = PRODUCTS.find((p) => p.id === parseInt(id))

  if (!product) {
    return (
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Product not found</h2>
          <Link
            to="/store"
            className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
          >
            Back to Store
          </Link>
        </div>
      </div>
    )
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    for (let i = 0; i < quantity; i++) {
      addToCart({
        ...product,
        size: selectedSize,
      })
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="pt-20 pb-12">
      {/* Toast Notification */}
      {added && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-green-500 text-white px-6 py-3 rounded-full shadow-lg animate-fadeIn">
          Added to cart!
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/store" className="hover:text-black">Store</Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-black font-semibold">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl h-96 lg:h-[500px] flex items-center justify-center text-9xl">
            {product.image}
          </div>

          {/* Product Details */}
          <div>
            <div className="mb-6">
              <h1 className="text-4xl font-bold text-black mb-4">{product.name}</h1>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-3xl font-bold text-black">${product.price}</span>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-400">★</span>
                  <span className="font-semibold text-gray-700">{product.rating}</span>
                </div>
              </div>
              <p className="text-gray-600 text-lg">{product.description}</p>
            </div>

            {/* Size Selection */}
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-4 text-black">Select Size</h3>
              <div className="grid grid-cols-4 gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 rounded-lg font-semibold transition-all ${
                      selectedSize === size
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selection */}
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4 text-black">Quantity</h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="bg-gray-200 text-gray-800 w-12 h-12 rounded-lg hover:bg-gray-300 transition-colors font-bold"
                >
                  −
                </button>
                <span className="text-2xl font-bold text-black w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="bg-gray-200 text-gray-800 w-12 h-12 rounded-lg hover:bg-gray-300 transition-colors font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="w-full bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition-colors font-bold text-lg mb-4"
            >
              Add to Cart
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => {
                if (isWishlisted) {
                  removeFromWishlist(product.id)
                  setIsWishlisted(false)
                } else {
                  addToWishlist(product)
                  setIsWishlisted(true)
                }
              }}
              className={`w-full py-4 rounded-lg font-bold text-lg transition-colors ${
                isWishlisted
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-gray-200 text-black hover:bg-gray-300'
              }`}
            >
              {isWishlisted ? '♥ Remove from Wishlist' : '♡ Add to Wishlist'}
            </button>

            {/* Additional Info */}
            <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-4">
                <span className="text-2xl">🚚</span>
                <div>
                  <h4 className="font-bold text-black">Free Shipping</h4>
                  <p className="text-sm text-gray-600">On orders over $50</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-2xl">↩️</span>
                <div>
                  <h4 className="font-bold text-black">Easy Returns</h4>
                  <p className="text-sm text-gray-600">30-day return policy</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-2xl">✓</span>
                <div>
                  <h4 className="font-bold text-black">Quality Guaranteed</h4>
                  <p className="text-sm text-gray-600">Premium materials</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-16">
          <h3 className="text-3xl font-bold mb-8 text-black">Related Products</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id)
              .slice(0, 4)
              .map((relatedProduct) => (
                <Link
                  key={relatedProduct.id}
                  to={`/product/${relatedProduct.id}`}
                  className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:scale-105 duration-300"
                >
                  <div className="bg-gradient-to-br from-blue-400 to-purple-500 h-48 flex items-center justify-center text-6xl">
                    {relatedProduct.image}
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-black mb-2">{relatedProduct.name}</h4>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-black">${relatedProduct.price}</span>
                      <span className="text-yellow-400">★ {relatedProduct.rating}</span>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>

        {/* Reviews Section */}
        <Reviews productId={product.id} productName={product.name} />
      </div>
    </div>
  )
}
