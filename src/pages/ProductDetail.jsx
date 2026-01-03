import { useContext, useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { WishlistContext } from '../context/WishlistContext'
import { productAPI } from '../services/api'
import Reviews from '../components/Reviews'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useContext(CartContext)
  const { addToWishlist, removeFromWishlist, isInWishlist } = useContext(WishlistContext)
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)

  // Fetch product and related products on mount
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await productAPI.getOne(id)
        const prod = response.product || response
        setProduct(prod)
        
        // Fetch all products to get related ones
        const allResponse = await productAPI.getAll()
        const allProducts = allResponse.data || []
        const related = allProducts
          .filter((p) => p.category === prod.category && p._id !== prod._id)
          .slice(0, 4)
        setRelatedProducts(related)
        setError(null)
      } catch (err) {
        setError('Failed to load product')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">{error || 'Product not found'}</h2>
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
              <div 
                className="prose prose-sm max-w-none text-gray-600 text-lg"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>

            {/* Size Selection */}
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-4 text-black">Select Size</h3>
              <div className="grid grid-cols-4 gap-3">
                {(product.sizes || ['XS', 'S', 'M', 'L', 'XL']).map((size) => (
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
                  removeFromWishlist(product._id)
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
            {relatedProducts.map((relatedProduct) => (
              <Link
                key={relatedProduct._id}
                to={`/product/${relatedProduct._id}`}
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
        <Reviews productId={product._id} productName={product.name} />
      </div>
    </div>
  )
}
