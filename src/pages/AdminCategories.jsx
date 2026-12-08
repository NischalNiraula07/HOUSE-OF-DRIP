import { useState, useEffect } from 'react'
import { asArray, categoryAPI } from '../services/api'
import { useAlert } from '../hooks/useAlert'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminCategories() {
  const { showSuccess, showError } = useAlert()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '📦',
    image: '',
    order: 0,
    isActive: true
  })

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await categoryAPI.getAll()
      setCategories(asArray(response, 'categories'))
    } catch (error) {
      showError('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      showError('Category name is required')
      return
    }

    try {
      if (editingId) {
        // Update existing category
        await categoryAPI.update(editingId, formData)
        showSuccess('✅ Category updated')
      } else {
        // Create new category
        await categoryAPI.create(formData)
        showSuccess('✅ Category created')
      }

      setFormData({ name: '', description: '', icon: '📦', image: '', order: 0, isActive: true })
      setEditingId(null)
      setShowForm(false)
      await fetchCategories()
    } catch (error) {
      showError(error.response?.data?.message || 'Operation failed')
    }
  }

  // Handle edit
  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      description: category.description || '',
      icon: category.icon || '📦',
      image: category.image || '',
      order: category.order || 0,
      isActive: category.isActive
    })
    setEditingId(category.slug)
    setShowForm(true)
  }

  // Handle delete
  const handleDelete = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return

    try {
      await categoryAPI.delete(slug)
      showSuccess('✅ Category deleted')
      await fetchCategories()
    } catch (error) {
      showError(error.response?.data?.message || 'Delete failed')
    }
  }

  // Handle cancel
  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({ name: '', description: '', icon: '📦', image: '', order: 0, isActive: true })
  }

  return (
    <div className="hod-admin-page">
      <AdminSidebar />
      <main className="hod-admin-main">
        <div className="hod-admin-content">
          {/* Header */}
          <div className="hod-admin-heading">
            <h1 className="hod-admin-kicker">House of Drip / Categories</h1>
            <h2>Manage product categories</h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(!showForm)
                if (showForm) handleCancel()
              }}
              className="hod-admin-primary"
            >
              {showForm ? '✕ Cancel' : '+ New Category'}
            </button>
          </div>

          {/* Form */}
          {showForm && (
            <div className="rounded-lg border p-6 mb-8" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
              <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-ink)' }}>
                {editingId ? 'Edit Category' : 'Create New Category'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Category Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Denim, Jackets"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    />
                  </div>

                  {/* Icon */}
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Icon (Emoji)
                    </label>
                    <input
                      type="text"
                      maxLength="2"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      placeholder="e.g., 👖"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    />
                  </div>

                  {/* Order */}
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={formData.order}
                      onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    />
                  </div>

                  {/* Active */}
                  <div className="flex items-center">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="w-5 h-5"
                      />
                      <span className="ml-3 text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>Active</span>
                    </label>
                  </div>

                  {/* Description */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description of this category"
                      rows="3"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    />
                  </div>

                  {/* Image URL */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                      style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                    />
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    style={{ background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                  >
                    {editingId ? 'Update Category' : 'Create Category'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{ background: 'var(--color-cream)', color: 'var(--color-ink)', border: 'var(--border-brand)', padding: '0.5rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Categories Grid */}
          {loading ? (
            <div className="flex justify-center items-center h-64" style={{ color: 'var(--color-muted)' }}>Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="text-center py-16 rounded-lg border p-6" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
              <div className="text-5xl mb-4">🏷️</div>
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-ink)' }}>No categories yet</h3>
              <p className="mb-4" style={{ color: 'var(--color-muted)' }}>Create your first category to get started</p>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                style={{ background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
              >
                + Create Category
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => (
                <div key={category._id} className="rounded-xl border overflow-hidden p-6 flex flex-col shadow-sm hover:shadow-md transition-shadow" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{category.icon}</div>
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--color-ink)' }}>{category.name}</h3>
                        <p className="text-xs font-mono" style={{ color: 'var(--color-muted)' }}>{category.slug}</p>
                      </div>
                    </div>
                    {!category.isActive && (
                      <span className="px-2 py-1 rounded text-xs font-semibold" style={{ backgroundColor: 'var(--color-cream)', color: 'var(--color-sepia)' }}>
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {category.description && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--color-muted)' }}>
                      {category.description}
                    </p>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 py-4 border-t border-b mb-4 text-center" style={{ borderColor: 'var(--color-line)' }}>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{category.productCount || 0}</p>
                      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>Products</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{category.order}</p>
                      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>Order</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--color-maroon)' }}>✓</p>
                      <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{category.isActive ? 'Active' : 'Off'}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => handleEdit(category)}
                      style={{ flex: 1, background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 0.8rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', fontSize: '0.875rem' }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(category.slug)}
                      disabled={category.productCount > 0}
                      style={{
                        flex: 1,
                        background: category.productCount > 0 ? 'var(--color-line)' : 'var(--color-cream)',
                        color: category.productCount > 0 ? 'var(--color-muted)' : 'var(--color-maroon)',
                        border: 'var(--border-brand)',
                        padding: '0.5rem 0.8rem',
                        borderRadius: '8px',
                        fontWeight: '500',
                        cursor: category.productCount > 0 ? 'not-allowed' : 'pointer',
                        fontSize: '0.875rem',
                      }}
                      title={category.productCount > 0 ? 'Cannot delete category with products' : 'Delete category'}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}