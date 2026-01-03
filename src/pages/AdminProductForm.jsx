import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { productAPI } from '../services/api'
import AdminSidebar from '../components/AdminSidebar'
import RichTextEditor from '../components/RichTextEditor'
import { useAlert } from '../hooks/useAlert'

export default function AdminProductForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { showSuccess, showError } = useAlert()
  const [loading, setLoading] = useState(id ? true : false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'jeans',
    image: '👖',
    stock: '',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [],
  })

  useEffect(() => {
    if (id) {
      fetchProduct()
    }
  }, [id])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const response = await productAPI.getOne(id)
      const product = response.product || response
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        image: product.image,
        stock: product.stock,
        sizes: product.sizes || [],
        colors: product.colors || [],
      })
    } catch (err) {
      showError('Failed to load product')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'price' || name === 'stock' ? parseFloat(value) : value,
    }))
  }

  const handleArrayInput = (e, field) => {
    const values = e.target.value.split(',').map((v) => v.trim()).filter((v) => v)
    setFormData((prev) => ({
      ...prev,
      [field]: values,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      if (id) {
        // Update existing product
        await productAPI.update(id, formData)
        showSuccess('✅ Product updated successfully!')
      } else {
        // Create new product
        await productAPI.create(formData)
        showSuccess('✅ Product created successfully!')
      }
      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Failed to save product')
      showError(err.message || 'Failed to save product')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveDraft = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await productAPI.saveDraft(formData)
      showSuccess('✅ Product saved as draft!')
      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Failed to save draft')
      showError(err.message || 'Failed to save draft')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <AdminSidebar />
        <div className="md:ml-64 pt-20 pb-12 px-6">
          <div className="max-w-2xl mx-auto py-8 flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <AdminSidebar />
      <div className="md:ml-64 pt-20 pb-12 px-4 md:px-6">
        <div className="max-w-3xl mx-auto py-8">
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => navigate('/admin/products')}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
              >
                ← Back
              </button>
              <h1 className="text-4xl font-bold text-gray-900">
                {id ? 'Edit Product' : 'Add New Product'}
              </h1>
              {id && (
                <button
                  onClick={() => navigate(`/admin/products/${id}/revisions`)}
                  className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm flex items-center gap-2"
                >
                  📜 View Revision History
                </button>
              )}
            </div>
            <p className="text-gray-600">
              {id ? 'Update product details' : 'Create a new product for your store'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-semibold text-red-900">Error</p>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            {/* Basic Information */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">📝</span> Basic Information
              </h2>

              {/* Name */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="e.g., Classic Blue Denim Jacket"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <RichTextEditor 
                  value={formData.description}
                  onChange={(html) => setFormData({ ...formData, description: html })}
                />
              </div>
            </div>

            {/* Pricing & Stock */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">💰</span> Pricing & Stock
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Price */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Price *</label>
                  <div className="flex items-center">
                    <span className="text-gray-500 text-lg mr-2">$</span>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      placeholder="99.99"
                    />
                  </div>
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="50"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="jeans">Jeans</option>
                    <option value="jackets">Jackets</option>
                    <option value="shirts">Shirts</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Variants */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">👕</span> Variants & Options
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Sizes */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.sizes.join(', ')}
                    onChange={(e) => handleArrayInput(e, 'sizes')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="XS, S, M, L, XL, XXL"
                  />
                </div>

                {/* Colors */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Colors (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.colors.join(', ')}
                    onChange={(e) => handleArrayInput(e, 'colors')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Black, Blue, White, Red"
                  />
                </div>
              </div>
            </div>

            {/* Display Settings */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-2xl">🎨</span> Display Settings
              </h2>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Image Emoji</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  maxLength="2"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-4xl text-center"
                  placeholder="👖"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Use emoji to represent your product (press Cmd+Ctrl+Space on Mac to open emoji picker)
                </p>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-8 border-t border-gray-200">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 rounded-lg hover:shadow-lg hover:-translate-y-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Saving...
                  </span>
                ) : (
                  <span>{id ? '✅ Update Product' : '➕ Create Product'}</span>
                )}
              </button>
              {!id && (
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={submitting}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-lg hover:shadow-lg hover:-translate-y-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Saving...
                    </span>
                  ) : (
                    <span>📋 Save as Draft</span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/admin/products')}
                className="flex-1 bg-gray-100 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
