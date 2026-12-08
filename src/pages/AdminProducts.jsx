import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { asArray, productAPI } from '../services/api'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminProducts() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await productAPI.getAll()
      setProducts(response.data || [])
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return

    try {
      await productAPI.delete(productId)
      setProducts(products.filter((p) => p._id !== productId))
    } catch (error) {
      console.error('Failed to delete product:', error)
      alert('Failed to delete product')
    }
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const categories = [...new Set(products.map((p) => p.category))]

  return (
    <div className="hod-admin-page">
      <AdminSidebar />
      <main className="hod-admin-main">
        <div className="hod-admin-content">
        <div className="max-w-7xl mx-auto py-8">
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center justify-between">
              <div>
                <h1 style={{ color: 'var(--color-ink)' }}>Products</h1>
                <p style={{ color: 'var(--color-muted)' }}>Manage your product catalog</p>
              </div>
              <button
                style={{ background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                onClick={() => navigate('/admin/products/add')}
              >
                <span className="text-xl">➕</span> Add Product
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm border" style={{ borderColor: 'var(--color-line)' }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Total Products</p>
              <p style={{ color: 'var(--color-ink)', fontSize: '3rem', fontWeight: 'bold' }}>{products.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border" style={{ borderColor: 'var(--color-line)' }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>In Stock</p>
              <p style={{ color: 'var(--color-maroon)', fontSize: '3rem', fontWeight: 'bold' }}>
                {products.filter((p) => p.stock > 0).length}
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border" style={{ borderColor: 'var(--color-line)' }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Out of Stock</p>
              <p style={{ color: 'var(--color-sepia)', fontSize: '3rem', fontWeight: 'bold' }}>
                {products.filter((p) => p.stock === 0).length}
              </p>
            </div>
          </div>

          {/* Filters Section */}
          <div className="hod-admin-panel" style={{ background: 'var(--color-cream)', border: '1px solid var(--color-line)' }}>
            <h2 style={{ color: 'var(--color-ink)', marginBottom: '1rem', fontSize: '1.25rem' }}>Search & Filter</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-muted)' }}>Search Products</label>
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border focus:outline-none focus:ring-2 focus:ring-maroon focus:border-transparent"
                  style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-muted)' }}>Category</label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full px-4 py-2 border focus:outline-none focus:ring-2 focus:ring-maroon focus:border-transparent"
                  style={{ borderColor: 'var(--color-line)', background: 'var(--color-cream)', color: 'var(--color-ink)' }}
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p style={{ color: 'var(--color-muted)' }}>
              Found {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Products Table */}
          <div className="hod-admin-product-table" style={{ borderColor: 'var(--color-line)' }}>
            {loading ? (
              <div className="p-12 flex items-center justify-center h-64" style={{ color: 'var(--color-muted)' }}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--color-maroon)' }}></div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 text-center" style={{ color: 'var(--color-muted)' }}>
                <div className="text-5xl mb-4">📭</div>
                <p className="text-lg font-medium" style={{ color: 'var(--color-ink)' }}>No products found</p>
                <p className="text-sm mt-2">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product._id} className="rounded-xl shadow-sm border overflow-hidden flex flex-col" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                    <div className="flex justify-between items-start px-6 pt-6 pb-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img src={product.image} alt={`${product.name} thumbnail`} className="w-12 h-12 object-cover rounded-lg" />
                        ) : (
                          <img
                            src={`https://picsum.photos/seed/${product._id}/100/100`}
                            alt={`${product.name} placeholder`}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold" style={{ color: 'var(--color-ink)' }}>{product.name}</p>
                          <p style={{ color: 'var(--color-muted)', fontSize: '0.75rem', fontFamily: 'monospace' }}>{product._id.substring(0, 8)}...</p>
                        </div>
                      </div>
                      <span
                        className="px-2 py-1 rounded text-xs font-bold uppercase"
                        style={{
                          backgroundColor: 'var(--color-cream)',
                          color: product.stock === 0 ? 'var(--color-maroon)' : product.stock < 10 ? 'var(--color-sepia)' : 'var(--color-maroon)',
                        }}
                      >
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>
                    <div className="px-6 pb-4 space-y-3">
                      <div className="flex items-baseline gap-2" style={{ color: 'var(--color-ink)' }}>
                        <span className="text-xl font-bold" style={{ color: 'var(--color-ink)' }}>${product.price.toFixed(2)}</span>
                        <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{product.category}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                        <span>⭐</span>
                        <span className="font-medium">{product.rating?.toFixed(1) || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="mt-auto" style={{ borderTop: '1px solid var(--color-line)', padding: '1rem' }}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/products/${product._id}`)}
                          style={{ flex: '1', background: 'var(--color-cream)', color: 'var(--color-maroon)', border: 'var(--border-brand)', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          style={{ flex: '1', background: 'var(--color-cream)', color: 'var(--color-ink)', border: 'var(--border-brand)', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </div>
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
