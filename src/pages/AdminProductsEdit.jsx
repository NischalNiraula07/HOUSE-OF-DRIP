import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import AdminSidebar from '../components/AdminSidebar'
import { productAPI, uploadAPI } from '../services/api'

export default function AdminProductsEdit() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    stock: '',
    image: '',
    gallery: [],
  })
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadingGallery, setUploadingGallery] = useState(false)

  // Fetch products
  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await productAPI.getAll()
      const productList = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.products)
            ? response.products
            : []
      setProducts(productList)
    } catch (err) {
      setError('Failed to load products')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    try {
      setUploadingGallery(true)
      setError('')

      const response = await uploadAPI.uploadMultipleImages(files)
      const uploadedImages = Array.isArray(response?.data?.images)
        ? response.data.images
        : Array.isArray(response?.images)
          ? response.images
          : []
      const newUrls = uploadedImages.map((img) => typeof img === 'string' ? img : img.url).filter(Boolean)

      setFormData((prev) => ({
        ...prev,
        gallery: [...(prev.gallery || []), ...newUrls],
      }))

      setSuccess(`${newUrls.length} images uploaded successfully`)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to upload images: ' + err.message)
      console.error(err)
    } finally {
      setUploadingGallery(false)
    }
  }

  const handleRemoveGalleryImage = async (index) => {
    try {
      const imageUrl = formData.gallery[index]
      const filename = imageUrl.replace('/uploads/', '')

      await uploadAPI.deleteImage(filename)

      setFormData((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((_, i) => i !== index),
      }))

      setSuccess('Image removed successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to remove image: ' + err.message)
      console.error(err)
    }
  }

  const handleSubmit = async () => {
    try {
      setError('')
      setSuccess('')

      if (!formData.name || !formData.price || !formData.category) {
        setError('Please fill in all required fields')
        return
      }

      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 0,
      }

      if (editingId) {
        // Update product
        await productAPI.update(editingId, payload)
        setSuccess('Product updated successfully')
      } else {
        // Create product
        await productAPI.create(payload)
        setSuccess('Product created successfully')
      }

      setFormData({
        name: '',
        price: '',
        description: '',
        category: '',
        stock: '',
        image: '',
        gallery: [],
      })
      setEditingId(null)
      setShowForm(false)
      await fetchProducts()
    } catch (err) {
      setError(err.message || 'Failed to save product')
      console.error(err)
    }
  }

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
      category: product.category,
      stock: product.stock || 0,
      image: product.image || '',
      gallery: Array.isArray(product.gallery) ? product.gallery : [],
    })
    setEditingId(product._id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id)
        setSuccess('Product deleted successfully')
        await fetchProducts()
      } catch (err) {
        setError('Failed to delete product')
        console.error(err)
      }
    }
  }

  const handleCancel = () => {
    setFormData({
      name: '',
      price: '',
      description: '',
      category: '',
      stock: '',
      image: '',
    })
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  const categories = ['T-Shirt', 'Denim', 'Hoodie', 'Jacket', 'Accessories']

  return (
    <div className="hod-admin-page">
      <AdminSidebar />
      <main className="hod-admin-main">
        <div className="hod-admin-content">
          <div className="max-w-7xl mx-auto py-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 style={{ color: 'var(--color-ink)' }}>Manage Products</h1>
                <p style={{ color: 'var(--color-muted)' }}>Create, edit and manage product inventory</p>
              </div>
              {!showForm && (
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  style={{ background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                >
                  ➕ Add New Product
                </button>
              )}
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

            {/* Product Form */}
            {showForm && (
              <div className="rounded-xl p-6 mb-8 border" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-ink)' }}>
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                      placeholder="Enter product name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Price *
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                      placeholder="Enter price"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => handleInputChange('stock', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows="4"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                    style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    placeholder="Enter product description"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => handleInputChange('image', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none"
                    style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    placeholder="Enter image URL"
                  />
                </div>

                {/* Product Gallery Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                    Product Gallery (Multiple Images)
                  </label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center" style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)' }}>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleGalleryUpload}
                      disabled={uploadingGallery}
                      className="hidden"
                      id="gallery-upload"
                    />
                    <label
                      htmlFor="gallery-upload"
                      className={`cursor-pointer block ${uploadingGallery ? 'opacity-50' : ''}`}
                    >
                      {uploadingGallery ? (
                        <>
                          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 mb-2" style={{ borderColor: 'var(--color-maroon)' }}></div>
                          <p style={{ color: 'var(--color-muted)' }}>Uploading images...</p>
                        </>
                      ) : (
                        <>
                          <p className="text-lg font-semibold mb-1" style={{ color: 'var(--color-ink)' }}>📸 Click to upload or drag images</p>
                          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>PNG, JPG, WebP, GIF (max 5MB each)</p>
                        </>
                      )}
                    </label>
                  </div>

                  {/* Display uploaded gallery images */}
                  {formData.gallery && formData.gallery.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-ink)' }}>
                        Uploaded Images ({formData.gallery.length})
                      </h4>
                      <div className="grid grid-cols-4 gap-4">
                        {formData.gallery.map((imageUrl, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={imageUrl}
                              alt={`Gallery ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg border"
                              style={{ borderColor: 'var(--color-line)' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryImage(index)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    style={{ background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                  >
                    {editingId ? 'Update Product' : 'Create Product'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{ background: 'var(--color-cream)', color: 'var(--color-ink)', border: 'var(--border-brand)', padding: '0.5rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Products Card Grid */}
            <div className="rounded-xl border overflow-hidden p-6" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
              {loading ? (
                <div className="p-12 text-center flex items-center justify-center h-64" style={{ color: 'var(--color-muted)' }}>
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--color-maroon)' }}></div>
                </div>
              ) : products.length === 0 ? (
                <div className="p-12 text-center" style={{ color: 'var(--color-muted)' }}>
                  <div className="text-5xl mb-4">📭</div>
                  <p className="text-lg font-medium" style={{ color: 'var(--color-ink)' }}>No products found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <div key={product._id} className="rounded-xl border overflow-hidden flex flex-col p-4" style={{ background: 'var(--color-cream)', borderColor: 'var(--color-line)' }}>
                      <div className="flex items-center gap-3 mb-4">
                        <img
                          src={product.image || `https://picsum.photos/seed/${product._id}/100/100`}
                          alt={`${product.name} thumbnail`}
                          className="w-12 h-12 object-cover rounded-lg border"
                          style={{ borderColor: 'var(--color-line)' }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-base truncate" style={{ color: 'var(--color-ink)' }}>{product.name}</p>
                          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{product.category || 'Uncategorized'}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-2 border-t border-b mb-4" style={{ borderColor: 'var(--color-line)' }}>
                        <span className="text-lg font-bold" style={{ color: 'var(--color-ink)' }}>${product.price ? product.price.toFixed(2) : '0.00'}</span>
                        <span className="px-2 py-0.5 rounded text-xs font-bold uppercase" style={{ backgroundColor: 'var(--color-cream)', color: product.stock === 0 ? 'var(--color-maroon)' : 'var(--color-sepia)' }}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-auto">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          style={{ flex: 1, background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.4rem 0.8rem', borderRadius: '6px', fontWeight: '500', cursor: 'pointer', fontSize: '0.875rem' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          style={{ flex: 1, background: 'var(--color-cream)', color: 'var(--color-ink)', border: 'var(--border-brand)', padding: '0.4rem 0.8rem', borderRadius: '6px', fontWeight: '500', cursor: 'pointer', fontSize: '0.875rem' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
