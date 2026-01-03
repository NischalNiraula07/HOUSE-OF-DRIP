import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import AdminSidebar from '../components/AdminSidebar'
import { productAPI } from '../services/api'

export default function AdminVariants() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [variants, setVariants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingVariant, setEditingVariant] = useState(null)
  const [formData, setFormData] = useState({
    size: '',
    color: '',
    stock: '',
    sku: '',
    price: '',
    image: ''
  })

  // Fetch products
  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const data = await productAPI.getAll()
      setProducts(data)
      setError('')
    } catch (err) {
      setError('Failed to load products')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectProduct = async (product) => {
    setSelectedProduct(product)
    setVariants(product.variants || [])
    setShowForm(false)
    setEditingVariant(null)
    setFormData({
      size: '',
      color: '',
      stock: '',
      sku: '',
      price: '',
      image: ''
    })
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async () => {
    if (!selectedProduct) {
      setError('Please select a product first')
      return
    }

    if (!formData.size || !formData.color || !formData.stock) {
      setError('Please fill in size, color, and stock')
      return
    }

    try {
      setError('')
      
      if (editingVariant) {
        // Update existing variant
        await productAPI.updateVariant(selectedProduct._id, editingVariant._id, {
          size: formData.size,
          color: formData.color,
          stock: parseInt(formData.stock),
          sku: formData.sku || undefined,
          price: formData.price ? parseFloat(formData.price) : undefined,
          image: formData.image || undefined
        })
        setSuccess('Variant updated successfully')
      } else {
        // Create new variant
        await productAPI.createVariant(selectedProduct._id, {
          size: formData.size,
          color: formData.color,
          stock: parseInt(formData.stock),
          sku: formData.sku || undefined,
          price: formData.price ? parseFloat(formData.price) : undefined,
          image: formData.image || undefined
        })
        setSuccess('Variant created successfully')
      }

      // Refresh variants
      const updated = await productAPI.getById(selectedProduct._id)
      setSelectedProduct(updated)
      setVariants(updated.variants || [])
      setShowForm(false)
      setEditingVariant(null)
      setFormData({
        size: '',
        color: '',
        stock: '',
        sku: '',
        price: '',
        image: ''
      })

      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to save variant')
      console.error(err)
    }
  }

  const handleEdit = (variant) => {
    setEditingVariant(variant)
    setFormData({
      size: variant.size,
      color: variant.color,
      stock: variant.stock.toString(),
      sku: variant.sku || '',
      price: variant.price ? variant.price.toString() : '',
      image: variant.image || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (variant) => {
    if (!selectedProduct) return

    if (window.confirm(`Delete ${variant.size}/${variant.color} variant?`)) {
      try {
        await productAPI.deleteVariant(selectedProduct._id, variant._id)
        setSuccess('Variant deleted successfully')
        
        // Refresh variants
        const updated = await productAPI.getById(selectedProduct._id)
        setSelectedProduct(updated)
        setVariants(updated.variants || [])

        setTimeout(() => setSuccess(''), 3000)
      } catch (err) {
        setError('Failed to delete variant')
        console.error(err)
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingVariant(null)
    setFormData({
      size: '',
      color: '',
      stock: '',
      sku: '',
      price: '',
      image: ''
    })
  }

  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  const availableColors = ['Black', 'White', 'Blue', 'Red', 'Green', 'Yellow', 'Purple']

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Manage Variants</h1>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-8">
              {/* Product List */}
              <div className="col-span-1">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold mb-4 text-gray-800">Products</h2>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {products.map((product) => (
                      <div
                        key={product._id}
                        onClick={() => handleSelectProduct(product)}
                        className={`p-3 rounded cursor-pointer transition-colors ${
                          selectedProduct?._id === product._id
                            ? 'bg-blue-100 border-2 border-blue-500'
                            : 'bg-gray-100 hover:bg-gray-200 border border-gray-300'
                        }`}
                      >
                        <div className="font-semibold text-gray-800">{product.name}</div>
                        <div className="text-sm text-gray-600">${product.price}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {product.variants?.length || 0} variants
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Variants Display */}
              <div className="col-span-2">
                {selectedProduct ? (
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-800">
                          {selectedProduct.name} - Variants
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                          Total: {variants.length} variants
                        </p>
                      </div>
                      {!showForm && (
                        <button
                          onClick={() => {
                            setEditingVariant(null)
                            setFormData({
                              size: '',
                              color: '',
                              stock: '',
                              sku: '',
                              price: '',
                              image: ''
                            })
                            setShowForm(true)
                          }}
                          className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                        >
                          + Add Variant
                        </button>
                      )}
                    </div>

                    {/* Variant Form */}
                    {showForm && (
                      <div className="mb-6 p-4 bg-gray-100 rounded-lg border-2 border-blue-300">
                        <h3 className="font-bold mb-4 text-gray-800">
                          {editingVariant ? 'Edit Variant' : 'New Variant'}
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Size *
                            </label>
                            <select
                              value={formData.size}
                              onChange={(e) => handleInputChange('size', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                            >
                              <option value="">Select size</option>
                              {availableSizes.map((size) => (
                                <option key={size} value={size}>
                                  {size}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Color *
                            </label>
                            <select
                              value={formData.color}
                              onChange={(e) => handleInputChange('color', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                            >
                              <option value="">Select color</option>
                              {availableColors.map((color) => (
                                <option key={color} value={color}>
                                  {color}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Stock *
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={formData.stock}
                              onChange={(e) => handleInputChange('stock', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                              placeholder="0"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              SKU (Optional)
                            </label>
                            <input
                              type="text"
                              value={formData.sku}
                              onChange={(e) => handleInputChange('sku', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                              placeholder="SKU"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Price Override (Optional)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={formData.price}
                              onChange={(e) => handleInputChange('price', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                              placeholder="Leave blank to use product price"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Image URL (Optional)
                            </label>
                            <input
                              type="text"
                              value={formData.image}
                              onChange={(e) => handleInputChange('image', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                              placeholder="Image URL"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 mt-6">
                          <button
                            onClick={handleSubmit}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            {editingVariant ? 'Update Variant' : 'Create Variant'}
                          </button>
                          <button
                            onClick={handleCancel}
                            className="flex-1 px-4 py-2 bg-gray-400 text-white font-semibold rounded-lg hover:bg-gray-500 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Variants Table */}
                    {variants.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b-2 border-gray-300 bg-gray-100">
                              <th className="text-left p-3 font-semibold text-gray-700">Size</th>
                              <th className="text-left p-3 font-semibold text-gray-700">Color</th>
                              <th className="text-left p-3 font-semibold text-gray-700">Stock</th>
                              <th className="text-left p-3 font-semibold text-gray-700">SKU</th>
                              <th className="text-left p-3 font-semibold text-gray-700">Price</th>
                              <th className="text-center p-3 font-semibold text-gray-700">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {variants.map((variant, index) => (
                              <tr
                                key={index}
                                className="border-b border-gray-200 hover:bg-gray-50"
                              >
                                <td className="p-3 text-gray-800 font-semibold">{variant.size}</td>
                                <td className="p-3 text-gray-800">{variant.color}</td>
                                <td className="p-3">
                                  <span
                                    className={`px-3 py-1 rounded text-sm font-semibold ${
                                      variant.stock > 0
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    {variant.stock}
                                  </span>
                                </td>
                                <td className="p-3 text-gray-600">{variant.sku || '-'}</td>
                                <td className="p-3 text-gray-600">
                                  {variant.price ? `$${variant.price}` : '-'}
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    onClick={() => handleEdit(variant)}
                                    className="px-3 py-1 mx-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(variant)}
                                    className="px-3 py-1 mx-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>No variants yet. Create one to get started!</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                    <p>Select a product to manage its variants</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
