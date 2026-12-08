import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'
import { asArray, productAPI, orderAPI } from '../services/api'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({
    totalProducts: 0,
    inStock: 0,
    outOfStock: 0,
    avgPrice: 0,
    totalOrders: 0,
    totalRevenue: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const productsResponse = await productAPI.getAll()
        const ordersResponse = await orderAPI.getAll()

        if (productsResponse.data) {
          setProducts(asArray(productsResponse, 'products'))

          const total = productsResponse.data.length
          const inStock = productsResponse.data.filter((p) => p.stock > 0).length
          const outOfStock = productsResponse.data.filter((p) => p.stock === 0).length
          const avgPrice =
            productsResponse.data.reduce((sum, p) => sum + p.price, 0) / total || 0

          setStats((prev) => ({
            ...prev,
            totalProducts: total,
            inStock,
            outOfStock,
            avgPrice: avgPrice.toFixed(2),
          }))
        }

        if (ordersResponse.data) {
          setOrders(asArray(ordersResponse, 'orders'))
          const totalRevenue = ordersResponse.data.reduce(
            (sum, order) => sum + (order.totalAmount || 0),
            0
          )
          setStats((prev) => ({
            ...prev,
            totalOrders: ordersResponse.data.length,
            totalRevenue: totalRevenue.toFixed(2),
          }))
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const recentProducts = products.slice(0, 5)
  const recentOrders = orders.slice(0, 5)

  if (loading) {
    return (
      <div className="hod-admin-page">
        <AdminSidebar />
        <main className="hod-admin-main">
          <div className="hod-admin-content">
            <div className="max-w-7xl mx-auto py-8 flex items-center justify-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--color-maroon)' }}></div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="hod-admin-page">
      <AdminSidebar />
      <main className="hod-admin-main">
        <div className="hod-admin-content">
          <div className="max-w-7xl mx-auto py-8">
            {/* Header Section */}
            <div className="mb-10">
              <h1 className="text-4xl font-bold" style={{ color: 'var(--color-ink)' }}>Dashboard</h1>
              <p className="mt-2" style={{ color: 'var(--color-muted)' }}>Welcome back! Here's your store overview.</p>
            </div>

            {/* Primary Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {[
                {
                  label: 'Total Products',
                  value: stats.totalProducts,
                  icon: '📦',
                  trend: '+2.5%',
                },
                {
                  label: 'In Stock',
                  value: stats.inStock,
                  icon: '✅',
                  trend: '+1.2%',
                },
                {
                  label: 'Total Orders',
                  value: stats.totalOrders,
                  icon: '🛒',
                  trend: '+3.8%',
                },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="rounded-xl shadow-sm hover:shadow-lg transition duration-300 overflow-hidden"
                  style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}
                >
                  <div className="h-2" style={{ background: 'var(--color-maroon)' }}></div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>{stat.label}</p>
                      <span className="text-3xl">{stat.icon}</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <p className="text-3xl font-bold" style={{ color: 'var(--color-ink)' }}>{stat.value}</p>
                      <span className="text-sm font-semibold" style={{ color: 'var(--color-green)' }}>{stat.trend}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Secondary Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div
                className="rounded-xl shadow-sm hover:shadow-lg transition duration-300 p-6"
                style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>Average Price</p>
                  <span className="text-3xl">💰</span>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--color-ink)' }}> ${stats.avgPrice}</p>
                <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>Per product average</p>
              </div>

              <div
                className="rounded-xl shadow-sm hover:shadow-lg transition duration-300 p-6"
                style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>Total Revenue</p>
                  <span className="text-3xl">📊</span>
                </div>
                <p className="text-3xl font-bold" style={{ color: 'var(--color-ink)' }}> ${stats.totalRevenue}</p>
                <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>From all orders</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                {
                  label: 'View Products',
                  icon: '📊',
                  path: '/admin/products',
                },
                {
                  label: 'Add Product',
                  icon: '➕',
                  path: '/admin/products/add',
                },
                {
                  label: 'View Orders',
                  icon: '🛒',
                  path: '/admin/orders',
                },
                {
                  label: 'Store Settings',
                  icon: '⚙️',
                  path: '#',
                },
              ].map((action, index) => (
                <button
                  key={index}
                  onClick={() => action.path !== '#' && navigate(action.path)}
                  disabled={action.path === '#'}
                  className="font-semibold py-4 px-6 rounded-xl transition hover:shadow-lg hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: action.path === '#' ? 'var(--color-line)' : 'var(--color-cream)',
                    color: action.path === '#' ? 'var(--color-muted)' : 'var(--color-maroon)',
                    border: 'var(--border-brand)',
                  }}
                >
                  <div className="text-2xl mb-2">{action.icon}</div>
                  <div className="text-sm">{action.label}</div>
                </button>
              ))}
            </div>

            {/* Tables Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Products */}
              <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-line)' }}>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: 'var(--color-ink)' }}>Recent Products</h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Latest {recentProducts.length} added</p>
                  </div>
                  <button
                    onClick={() => navigate('/admin/products')}
                    className="text-sm font-semibold"
                    style={{ color: 'var(--color-maroon)' }}
                  >
                    View All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead style={{ background: 'var(--color-cream)' }}>
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--color-ink)' }}>Name</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--color-ink)' }}>Price</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--color-ink)' }}>Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentProducts.length > 0 ? (
                        recentProducts.map((product) => (
                          <tr key={product._id}>
                            <td className="px-6 py-4 text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
                              {product.name.substring(0, 25)}
                            </td>
                            <td className="px-6 py-4 text-sm" style={{ color: 'var(--color-ink)' }}>${product.price}</td>
                            <td className="px-6 py-4 text-sm">
                              <span
                                className="px-3 py-1 rounded-full text-xs font-semibold"
                                style={{
                                  backgroundColor: product.stock > 0 ? 'var(--color-cream)' : 'var(--color-cream)',
                                  color: product.stock > 0 ? 'var(--color-sepia)' : 'var(--color-maroon)',
                                }}
                              >
                                {product.stock > 0 ? `${product.stock} in stock` : 'Out'}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="px-6 py-8 text-center" style={{ color: 'var(--color-muted)' }}>
                            No products found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-line)' }}>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: 'var(--color-ink)' }}>Recent Orders</h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Latest {recentOrders.length} orders</p>
                  </div>
                  <button
                    onClick={() => navigate('/admin/orders')}
                    className="text-sm font-semibold"
                    style={{ color: 'var(--color-maroon)' }}
                  >
                    View All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead style={{ background: 'var(--color-cream)' }}>
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--color-ink)' }}>Order</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--color-ink)' }}>Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--color-ink)' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.length > 0 ? (
                        recentOrders.map((order) => (
                          <tr key={order._id}>
                            <td className="px-6 py-4 text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
                              {order._id.substring(0, 8)}...
                            </td>
                            <td className="px-6 py-4 text-sm" style={{ color: 'var(--color-ink)' }}>
                              ${order.totalAmount?.toFixed(2) || '0.00'}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <span
                                className="px-3 py-1 rounded-full text-xs font-semibold"
                                style={{ backgroundColor: 'var(--color-cream)', color: 'var(--color-maroon)' }}
                              >
                                {order.status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="px-6 py-8 text-center" style={{ color: 'var(--color-muted)' }}>
                            No orders found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}