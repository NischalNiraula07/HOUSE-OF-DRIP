import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'
import { productAPI, orderAPI } from '../services/api'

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
          setProducts(productsResponse.data)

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
          setOrders(ordersResponse.data)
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
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar />
        <div className="md:ml-64 pt-20 pb-12 px-6">
          <div className="max-w-7xl mx-auto py-8 flex items-center justify-center h-96">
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
        <div className="max-w-7xl mx-auto py-8">
          {/* Header Section */}
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome back! Here's your store overview.</p>
          </div>

          {/* Primary Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[
              {
                label: 'Total Products',
                value: stats.totalProducts,
                icon: '📦',
                trend: '+2.5%',
                color: 'from-blue-500 to-blue-600',
              },
              {
                label: 'In Stock',
                value: stats.inStock,
                icon: '✅',
                trend: '+1.2%',
                color: 'from-green-500 to-green-600',
              },
              {
                label: 'Total Orders',
                value: stats.totalOrders,
                icon: '🛒',
                trend: '+3.8%',
                color: 'from-purple-500 to-purple-600',
              },
            ].map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition duration-300 overflow-hidden border border-gray-100"
              >
                <div className={`h-2 bg-gradient-to-r ${stat.color}`}></div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                    <span className="text-3xl">{stat.icon}</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <span className="text-green-600 text-sm font-semibold">{stat.trend}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Secondary Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition duration-300 border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-600 text-sm font-medium">Average Price</p>
                <span className="text-3xl">💰</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">${stats.avgPrice}</p>
              <p className="text-gray-500 text-xs mt-2">Per product average</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition duration-300 border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
                <span className="text-3xl">📊</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">${stats.totalRevenue}</p>
              <p className="text-gray-500 text-xs mt-2">From all orders</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                label: 'View Products',
                icon: '📊',
                path: '/admin/products',
                color: 'from-blue-500 to-blue-600',
              },
              {
                label: 'Add Product',
                icon: '➕',
                path: '/admin/products/add',
                color: 'from-green-500 to-green-600',
              },
              {
                label: 'View Orders',
                icon: '🛒',
                path: '/admin/orders',
                color: 'from-purple-500 to-purple-600',
              },
              {
                label: 'Store Settings',
                icon: '⚙️',
                path: '#',
                color: 'from-gray-500 to-gray-600',
              },
            ].map((action, index) => (
              <button
                key={index}
                onClick={() => action.path !== '#' && navigate(action.path)}
                disabled={action.path === '#'}
                className={`bg-gradient-to-r ${action.color} text-white font-semibold py-4 px-6 rounded-xl transition hover:shadow-lg hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <div className="text-2xl mb-2">{action.icon}</div>
                <div className="text-sm">{action.label}</div>
              </button>
            ))}
          </div>

          {/* Tables Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Products */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Recent Products</h2>
                  <p className="text-sm text-gray-500 mt-1">Latest {recentProducts.length} added</p>
                </div>
                <button
                  onClick={() => navigate('/admin/products')}
                  className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
                >
                  View All →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Stock
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentProducts.length > 0 ? (
                      recentProducts.map((product) => (
                        <tr key={product._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                            {product.name.substring(0, 25)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">${product.price}</td>
                          <td className="px-6 py-4 text-sm">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                product.stock > 0
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {product.stock > 0 ? `${product.stock} in stock` : 'Out'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                          No products found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
                  <p className="text-sm text-gray-500 mt-1">Latest {recentOrders.length} orders</p>
                </div>
                <button
                  onClick={() => navigate('/admin/orders')}
                  className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
                >
                  View All →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {recentOrders.length > 0 ? (
                      recentOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                            {order._id.substring(0, 8)}...
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            ${order.totalAmount?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                              {order.status || 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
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
    </div>
  )
}
