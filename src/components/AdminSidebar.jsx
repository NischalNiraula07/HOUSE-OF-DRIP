import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const { logout, user } = useAuth()
  const location = useLocation()

  const menuItems = [
    { label: 'Overview', path: '/admin', code: '01' },
    { label: 'Products', path: '/admin/products/manage', code: '02' },
    { label: 'Catalog', path: '/admin/products', code: '03' },
    { label: 'Categories', path: '/admin/categories', code: '04' },
    { label: 'Orders', path: '/admin/orders', code: '05' },
    { label: 'Content', path: '/admin/content', code: '06' },
    { label: 'Analytics', path: '/admin/analytics', code: '07' },
    { label: 'Variants', path: '/admin/variants', code: '08' },
    { label: 'Import', path: '/admin/import', code: '09' },
    { label: 'A/B Testing', path: '/admin/ab-testing', code: '10' },
  ]

  const isActive = (path) => {
    const pathname = location.pathname
    if (path === '/admin') return pathname === '/admin'
    if (path === '/admin/products/manage') {
      return pathname === '/admin/products/manage' ||
        pathname === '/admin/products/add' ||
        /^\/admin\/products\/[^/]+/.test(pathname)
    }
    if (path === '/admin/products') return pathname === '/admin/products'
    return pathname === path || pathname.startsWith(`${path}/`)
  }

  return (
    <>
      <header className="hod-admin-header">
        <div className="hod-admin-header-inner">
          <button
            type="button"
            className="hod-admin-menu-button"
            onClick={() => setIsOpen(true)}
            aria-label="Open admin navigation"
          >
            Menu
          </button>
          <Link to="/admin" className="hod-admin-wordmark">House of Drip / CMS</Link>
          <div className="hod-admin-user">
            <span>{user?.name || 'Admin'}</span>
            <button type="button" onClick={() => { logout(); window.location.href = '/' }}>Exit</button>
          </div>
        </div>
      </header>

      <aside className={`hod-admin-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="hod-admin-sidebar-head">
          <p className="hod-admin-kicker">Control Room</p>
          <button type="button" onClick={() => setIsOpen(false)} aria-label="Close admin navigation">Close</button>
        </div>

        <nav className="hod-admin-nav" aria-label="Admin navigation">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={isActive(item.path) ? 'is-active' : ''}
            >
              <span>{item.code}</span>
              <strong>{item.label}</strong>
            </Link>
          ))}
        </nav>

        <div className="hod-admin-sidebar-foot">
          <span>Store status</span>
          <strong><i /> Online</strong>
        </div>
      </aside>

      {isOpen && <button className="hod-admin-overlay" type="button" aria-label="Close admin navigation" onClick={() => setIsOpen(false)} />}
    </>
  )
}
