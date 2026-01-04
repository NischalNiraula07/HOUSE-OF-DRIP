import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const { logout, user } = useAuth()
  const location = useLocation()

  const menuItems = [
    { label: 'Dashboard', path: '/admin', icon: '📊', desc: 'Overview' },
    { label: 'Analytics', path: '/admin/analytics', icon: '📈', desc: 'Performance' },
    { label: 'A/B Testing', path: '/admin/ab-testing', icon: '🧪', desc: 'Experiments' },
    { label: 'Manage Products', path: '/admin/products/manage', icon: '✏️', desc: 'Edit/Create products' },
    { label: 'Product Variants', path: '/admin/variants', icon: '🎨', desc: 'Manage variants' },
    { label: 'Categories', path: '/admin/categories', icon: '🏷️', desc: 'Manage categories' },
    { label: 'Bulk Import', path: '/admin/import', icon: '📥', desc: 'Import from CSV' },
    { label: 'Products', path: '/admin/products', icon: '📦', desc: 'View catalog' },
    { label: 'Content', path: '/admin/content', icon: '📄', desc: 'Pages & Settings' },
    { label: 'Orders', path: '/admin/orders', icon: '🛒', desc: 'Track orders' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <>
      {/* Top Navbar */}
      <nav className="fixed top-0 w-full bg-white border-b border-gray-200 z-50 h-20 flex items-center px-6">
        <div className="flex items-center justify-between w-full max-w-full">
          {/* Left side - Logo and Menu Toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="hidden md:flex items-center gap-2">
              <div className="text-2xl font-bold text-black">HOD</div>
              <div className="text-xs text-gray-500 font-semibold">ADMIN</div>
            </div>
          </div>

          {/* Right side - User Info and Logout */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-black">{user?.name || 'Admin'}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0) || 'A'}
              </div>
            </div>
            <button
              onClick={() => {
                logout()
                window.location.href = '/'
              }}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
              title="Logout"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-20 h-[calc(100vh-80px)] w-64 bg-gradient-to-b from-gray-900 to-black text-white transform transition-transform duration-300 ease-in-out z-40 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold mb-2">Navigation</h2>
          <p className="text-gray-400 text-xs">Control your store</p>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition group ${
                isActive(item.path)
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-sm">{item.label}</p>
                <p className="text-xs text-gray-400 group-hover:text-gray-300">{item.desc}</p>
              </div>
              {isActive(item.path) && (
                <div className="w-2 h-2 rounded-full bg-white"></div>
              )}
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800 bg-gradient-to-t from-black to-transparent">
          <div className="p-4 rounded-lg bg-gray-800/50 border border-gray-700">
            <p className="text-xs text-gray-400 mb-2">Store Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm font-semibold text-green-400">Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden mt-20"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
