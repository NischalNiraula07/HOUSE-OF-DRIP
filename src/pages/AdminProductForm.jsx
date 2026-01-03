import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { productAPI } from '../services/api'

export default function AdminProductForm() {
  const navigate = useNavigate()
  const { id } = useParams()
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
      setError('Failed to load product')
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
        alert('Product updated successfully')
      } else {
        // Create new product
        await productAPI.create(formData)
        alert('Product created successfully')
      }
      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Failed to save product')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="pt-20 pb-12 min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="pt-20 pb-12 min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <Link to="/admin/products" className="text-blue-500 hover:text-blue-700 font-semibold mb-4 inline-block">
            ← Back to Products
          </Link>
          <h1 className="text-4xl font-bold text-black">{id ? 'Edit Product' : 'Add New Product'}</h1>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-8 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Name */}
            <div className="col-span-2">
              <label className="block text-black font-semibold mb-2">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Classic Blue Denim"
              />
            </div>

            {/* Description */}
            <div className="col-span-2">
              <label className="block text-black font-semibold mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the product..."
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-black font-semibold mb-2">Price *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                step="0.01"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="99.99"
              />
            </div>

            {/* Stock */}
            <div>
              <label className="block text-black font-semibold mb-2">Stock *</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="50"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-black font-semibold mb-2">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="jeans">Jeans</option>
                <option value="jackets">Jackets</option>
                <option value="shirts">Shirts</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>

            {/* Image Emoji */}
            <div>
              <label className="block text-black font-semibold mb-2">Image Emoji</label>
              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                maxLength="2"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-2xl"
                placeholder="👖"
              />
            </div>

            {/* Sizes */}
            <div>
              <label className="block text-black font-semibold mb-2">Sizes (comma-separated)</label>
              <input
                type="text"
                value={formData.sizes.join(', ')}
                onChange={(e) => handleArrayInput(e, 'sizes')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="XS, S, M, L, XL"
              />
            </div>

            {/* Colors */}
            <div>
              <label className="block text-black font-semibold mb-2">Colors (comma-separated)</label>
              <input
                type="text"
                value={formData.colors.join(', ')}
                onChange={(e) => handleArrayInput(e, 'colors')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Black, Blue, White"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : id ? 'Update Product' : 'Create Product'}
            </button>
            <Link
              to="/admin/products"
              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition-colors font-semibold text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
