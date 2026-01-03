import { useContext, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../services/api'

export default function Checkout() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const { cart, clearCart } = useContext(CartContext)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'USA',
    paymentMethod: 'credit_card',
  })
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [error, setError] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const subtotal = cart.reduce((sum, item) => sum + item.price, 0)
  const tax = subtotal * 0.1
  const total = subtotal + tax

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    
    if (!formData.firstName || !formData.email || !formData.address) {
      setError('Please fill in all required fields')
      return
    }

    setIsProcessing(true)
    try {
      // Create order via API with correct backend structure
      const orderData = {
        user: user?._id || user?.id,
        orderItems: cart.map((item) => ({
          product: item._id || item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          size: item.size || '',
        })),
        shippingAddress: {
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country || 'USA',
        },
        paymentMethod: formData.paymentMethod,
        subtotal: subtotal,
        tax: tax,
        shippingCost: 0,
        totalAmount: subtotal + tax,
      }

      const response = await orderAPI.create(orderData)
      
      setOrderPlaced(true)
      setOrderId(response.data?._id || response.data?.id || response.orderId)
      clearCart()
      
      setTimeout(() => {
        navigate('/store')
      }, 3000)
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.')
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  if (cart.length === 0 && !orderPlaced) {
    return (
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">No items to checkout</h2>
          <Link
            to="/store"
            className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  if (orderPlaced) {
    return (
      <div className="pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-6 py-12 text-center">
          <div className="bg-green-50 border border-green-200 rounded-2xl p-8">
            <svg className="w-16 h-16 mx-auto text-green-500 mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <h2 className="text-3xl font-bold text-green-700 mb-2">Order Confirmed!</h2>
            <p className="text-gray-600 mb-4">Thank you for your purchase. Your order has been placed successfully.</p>
            <p className="text-sm text-gray-500 mb-6">Order ID: #{orderId ? orderId.substring(0, 8).toUpperCase() : 'PENDING'}</p>
            <p className="text-gray-600">Redirecting to store in 3 seconds...</p>
          </div>
        </div>
      </div>
    )
  }

  // Check if user is logged in
  if (!authLoading && !user) {
    return (
      <div className="pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please log in to proceed with checkout</p>
          <Link
            to="/login"
            className="inline-block bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-20 pb-12">
      <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white">Checkout</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Shipping Information */}
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                <h3 className="text-2xl font-bold mb-6 text-black">Shipping Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name *"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="col-span-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="col-span-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email *"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="col-span-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="col-span-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="text"
                    name="address"
                    placeholder="Address *"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="col-span-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="col-span-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="col-span-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <input
                    type="text"
                    name="zipCode"
                    placeholder="ZIP Code"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    className="col-span-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="col-span-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="USA">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="Mexico">Mexico</option>
                    <option value="UK">United Kingdom</option>
                    <option value="Australia">Australia</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                <h3 className="text-2xl font-bold mb-6 text-black">Payment Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-black font-semibold mb-2">Payment Method</label>
                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
                    >
                      <option value="credit_card">Credit Card</option>
                      <option value="debit_card">Debit Card</option>
                      <option value="paypal">PayPal</option>
                      <option value="stripe">Stripe</option>
                    </select>
                  </div>
                  <p className="text-sm text-gray-600">Your payment will be securely processed. We do not store your payment information.</p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition-colors font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing Order...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h3 className="text-2xl font-bold mb-6 text-black">Order Summary</h3>
              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto border-b border-gray-200/20 pb-6">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="text-black font-semibold">${item.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
              </div>
              <div className="border-t border-gray-200/20 mt-4 pt-4 flex justify-between text-lg font-bold text-black">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
