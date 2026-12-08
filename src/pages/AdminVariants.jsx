import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import AdminSidebar from '../components/AdminSidebar'
import { asArray, productAPI } from '../services/api'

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
      setProducts(asArray(data, 'products'))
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
    <div className="hod-admin-page">
      <AdminSidebar />
      <main className="hod-admin-main">
        <div className="hod-admin-content">
          <div className="max-w-7xl mx-auto py-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <h1 style={{ color: 'var(--color-ink)', fontSize: '2rem', fontWeight: '700' }}>Manage Variants</h1>
                  <p style={{ color: 'var(--color-muted)' }}>Manage size, color, stock, SKU, price and image variants per product</p>
                </div>
              </div>
            </div>

            {/* Alerts */}
            {error && (
              <div className="mb-4 p-4 rounded-lg border" style={{ backgroundColor: 'var(--color-cream)', borderColor: 'var(--color-maroon)', color: 'var(--color-maroon)' }}>
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-4 rounded-lg border" style={{ backgroundColor: 'var(--color-cream)', borderColor: 'var(--color-line)', color: 'var(--color-ink)' }}>
                {success}
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center flex items-center justify-center h-64" style={{ color: 'var(--color-muted)' }}>
                <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: 'var(--color-maroon)' }}></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Product List */}
                <div className="lg:col-span-3">
                  <div className="rounded-xl border overflow-hidden p-6" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                    <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--color-ink)' }}>Products</h2>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                      {products.map((product) => (
                        <div
                          key={product._id}
                          onClick={() => handleSelectProduct(product)}
                          className="p-3 rounded cursor-pointer transition-colors border"
                          style={{
                            borderColor: selectedProduct?._id === product._id ? 'var(--color-maroon)' : 'var(--color-line)',
                            backgroundColor: selectedProduct?._id === product._id ? 'var(--color-cream)' : 'transparent'
                          }}
                        >
                          <div className="font-semibold" style={{ color: 'var(--color-ink)' }}>{product.name}</div>
                          <div className="text-sm" style={{ color: 'var(--color-muted)' }}>${product.price}</div>
                          <div className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                            {product.variants?.length || 0} variants
                          </div>
                        </div>
                      ))}
                      {products.length === 0 && (
                        <div className="text-center py-4" style={{ color: 'var(--color-muted)' }}>
                          No products available
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Variants Display */}
                <div className="lg:col-span-9">
                  {selectedProduct ? (
                    <div className="rounded-xl border overflow-hidden p-6" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h2 className="text-xl font-bold" style={{ color: 'var(--color-ink)' }}>
                            {selectedProduct.name} - Variants
                          </h2>
                          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
                            Total: {variants.length} variants
                          </p>
                        </div>
                        {!showForm && (
                          <button
                            type="button"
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
                            style={{ background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: '500', cursor: 'pointer' }}
                          >
                            + Add Variant
                          </button>
                        )}
                      </div>

                      {/* Variant Form */}
                      {showForm && (
                        <div className="mb-6 p-6 rounded-xl border" style={{ background: 'var(--color-cream)', borderColor: 'var(--color-line)' }}>
                          <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-ink)' }}>
                            {editingVariant ? 'Edit Variant' : 'New Variant'}
                          </h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                                Size *
                              </label>
                              <select
                                value={formData.size}
                                onChange={(e) => handleInputChange('size', e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                                style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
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
                              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                                Color *
                              </label>
                              <select
                                value={formData.color}
                                onChange={(e) => handleInputChange('color', e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                                style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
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
                              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                                Stock *
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={formData.stock}
                                onChange={(e) => handleInputChange('stock', e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                                style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                                placeholder="0"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                                SKU (Optional)
                              </label>
                              <input
                                type="text"
                                value={formData.sku}
                                onChange={(e) => handleInputChange('sku', e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                                style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                                placeholder="SKU"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                                Price Override (Optional)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => handleInputChange('price', e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                                style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                                placeholder="Leave blank to use product price"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                                Image URL (Optional)
                              </label>
                              <input
                                type="text"
                                value={formData.image}
                                onChange={(e) => handleInputChange('image', e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                                style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                                placeholder="Image URL"
                              />
                            </div>
                          </div>

                          <div className="flex gap-4 mt-6">
                            <button
                              type="button"
                              onClick={handleSubmit}
                              style={{ flex: 1, background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: '500', cursor: 'pointer' }}
                            >
                              {editingVariant ? 'Update Variant' : 'Create Variant'}
                            </button>
                            <button
                              type="button"
                              onClick={handleCancel}
                              style={{ flex: 1, background: 'var(--color-cream)', color: 'var(--color-ink)', border: 'var(--border-brand)', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: '500', cursor: 'pointer' }}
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
                              <tr className="border-b" style={{ borderColor: 'var(--color-line)' }}>
                                <th className="text-left p-3 font-semibold text-left" style={{ color: 'var(--color-ink)' }}>Size</th>
                                <th className="text-left p-3 font-semibold text-left" style={{ color: 'var(--color-ink)' }}>Color</th>
                                <th className="text-left p-3 font-semibold text-left" style={{ color: 'var(--color-ink)' }}>Stock</th>
                                <th className="text-left p-3 font-semibold text-left" style={{ color: 'var(--color-ink)' }}>SKU</th>
                                <th className="text-left p-3 font-semibold text-left" style={{ color: 'var(--color-ink)' }}>Price</th>
                                <th className="text-center p-3 font-semibold text-center" style={{ color: 'var(--color-ink)' }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {variants.map((variant, index) => (
                                <tr
                                  key={index}
                                  className="border-b"
                                  style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-cream)' }}
                                >
                                  <td className="p-3 font-semibold" style={{ color: 'var(--color-ink)' }}>{variant.size}</td>
                                  <td className="p-3" style={{ color: 'var(--color-ink)' }}>{variant.color}</td>
                                  <td className="p-3">
                                    <span
                                      className="px-3 py-1 rounded text-sm font-semibold"
                                      style={{
                                        backgroundColor: variant.stock > 0 ? 'var(--color-cream)' : 'var(--color-cream)',
                                        color: variant.stock > 0 ? (variant.stock < 10 ? 'var(--color-sepia)' : 'var(--color-maroon)') : 'var(--color-maroon)',
                                        border: 'var(--border-brand)'
                                      }}
                                    >
                                      {variant.stock}
                                    </span>
                                  </td>
                                  <td className="p-3" style={{ color: 'var(--color-muted)' }}>{variant.sku || '-'}</td>
                                  <td className="p-3" style={{ color: 'var(--color-muted)' }}>
                                    {variant.price ? `$${variant.price}` : '-'}
                                  </td>
                                  <td className="p-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleEdit(variant)}
                                      style={{ marginRight: '0.5rem', background: 'var(--color-white)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '500', cursor: 'pointer' }}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(variant)}
                                      style={{ background: 'var(--color-white)', color: 'var(--color-ink)', border: 'var(--border-brand)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '500', cursor: 'pointer' }}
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
                        <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
                          <p>No variants yet. Create one to get started!</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border overflow-hidden p-6 flex flex-col items-center justify-center h-64" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)', color: 'var(--color-muted)' }}>
                      <p>Select a product to manage its variants</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
