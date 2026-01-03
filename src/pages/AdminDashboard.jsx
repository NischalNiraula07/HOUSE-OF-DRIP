import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminDashboard() {
  const { user } = useAuth()

  return (
    <div className="pt-20 pb-12 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name || 'Admin'}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Products</p>
                <p className="text-3xl font-bold text-black mt-2">8</p>
              </div>
              <div className="text-4xl">📦</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Orders</p>
                <p className="text-3xl font-bold text-black mt-2">--</p>
              </div>
              <div className="text-4xl">🛒</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Users</p>
                <p className="text-3xl font-bold text-black mt-2">--</p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Revenue</p>
                <p className="text-3xl font-bold text-black mt-2">$0</p>
              </div>
              <div className="text-4xl">💰</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Products Management */}
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl">📦</div>
              <div>
                <h2 className="text-2xl font-bold text-black">Products</h2>
                <p className="text-gray-600">Manage your product catalog</p>
              </div>
            </div>
            <div className="space-y-3">
              <Link
                to="/admin/products"
                className="block bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors text-center font-semibold"
              >
                View All Products
              </Link>
              <Link
                to="/admin/products/add"
                className="block bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors text-center font-semibold"
              >
                Add New Product
              </Link>
            </div>
          </div>

          {/* Orders Management */}
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl">🛒</div>
              <div>
                <h2 className="text-2xl font-bold text-black">Orders</h2>
                <p className="text-gray-600">Track and manage orders</p>
              </div>
            </div>
            <div className="space-y-3">
              <Link
                to="/admin/orders"
                className="block bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors text-center font-semibold"
              >
                View All Orders
              </Link>
              <button
                disabled
                className="w-full bg-gray-300 text-gray-600 px-6 py-3 rounded-lg cursor-not-allowed text-center font-semibold"
              >
                Coming Soon
              </button>
            </div>
          </div>

          {/* Users Management */}
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl">👥</div>
              <div>
                <h2 className="text-2xl font-bold text-black">Users</h2>
                <p className="text-gray-600">Manage user accounts</p>
              </div>
            </div>
            <div className="space-y-3">
              <Link
                to="/admin/users"
                className="block bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors text-center font-semibold"
              >
                View All Users
              </Link>
              <button
                disabled
                className="w-full bg-gray-300 text-gray-600 px-6 py-3 rounded-lg cursor-not-allowed text-center font-semibold"
              >
                Coming Soon
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl">⚙️</div>
              <div>
                <h2 className="text-2xl font-bold text-black">Settings</h2>
                <p className="text-gray-600">System configuration</p>
              </div>
            </div>
            <div className="space-y-3">
              <button
                disabled
                className="w-full bg-gray-300 text-gray-600 px-6 py-3 rounded-lg cursor-not-allowed text-center font-semibold"
              >
                Coming Soon
              </button>
              <button
                disabled
                className="w-full bg-gray-300 text-gray-600 px-6 py-3 rounded-lg cursor-not-allowed text-center font-semibold"
              >
                Coming Soon
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-600">
          <p>HOD Admin Panel • Version 1.0</p>
        </div>
      </div>
    </div>
  )
}
