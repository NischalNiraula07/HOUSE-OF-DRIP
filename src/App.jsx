import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import React from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Toast from './components/Toast'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Store from './pages/Store'
import Collections from './pages/Collections'
import About from './pages/About'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ProductDetail from './pages/ProductDetail'
import Search from './pages/Search'
import Contact from './pages/Contact'
import Wishlist from './pages/Wishlist'
import Login from './pages/Login'
import Signup from './pages/Signup'
import NotFound from './pages/NotFound'
import AdminDashboard from './pages/AdminDashboard'
import AdminProducts from './pages/AdminProducts'
import AdminProductForm from './pages/AdminProductForm'
import AdminOrders from './pages/AdminOrders'
import AdminContent from './pages/AdminContent'
import AdminProductsEdit from './pages/AdminProductsEdit'
import AdminVariants from './pages/AdminVariants'
import AdminImport from './pages/AdminImport'
import AdminCategories from './pages/AdminCategories'
import AdminRevisionHistory from './pages/AdminRevisionHistory'
import AdminAnalytics from './pages/AdminAnalytics'
import AdminABTesting from './pages/AdminABTesting'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { ReviewProvider } from './context/ReviewContext'
import { AuthProvider } from './context/AuthContext'
import { AlertProvider } from './context/AlertContext'
import { ThemeProvider } from './context/ThemeContext'
import VonderNavbar from './components/VonderNavbar'
import VonderFooter from './components/VonderFooter'
import VonderHome from './pages/VonderHome'
import VonderCollections from './pages/VonderCollections'
import VonderAbout from './pages/VonderAbout'
import EditorialMotion from './components/EditorialMotion'
import AdminDashboardEditorial from './pages/AdminDashboardEditorial'
import AdminProductsEditorial from './pages/AdminProductsEditorial'
import AdminProductFormEditorial from './pages/AdminProductFormEditorial'
import AdminOrdersEditorial from './pages/AdminOrdersEditorial'
import AdminContentEditorial from './pages/AdminContentEditorial'
import AdminAnalyticsEditorial from './pages/AdminAnalyticsEditorial'

export default function App() {
  return (
    <ThemeProvider>
      <AlertProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <ReviewProvider>
                <Router>
                  <EditorialMotion />
                  <VonderNavbar />
                  <Toast />
                  <main className="hod-routed-content">
                    <Routes>
                      <Route path="/" element={<VonderHome />} />
                      <Route path="/store" element={<Store />} />
                      <Route path="/collections" element={<VonderCollections />} />
                      <Route path="/about" element={<VonderAbout />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/search" element={<Search />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                      
                      {/* Admin Routes - Protected */}
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminDashboardEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/products"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminProductsEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/products/add"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminProductFormEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/products/:id"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminProductFormEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/orders"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminOrdersEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/content"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminContentEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/products/manage"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminProductsEdit />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/variants"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminVariants />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/import"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminImport />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/categories"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminCategories />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/products/:id/revisions"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminRevisionHistory />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/analytics"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminAnalyticsEditorial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/ab-testing"
                        element={
                          <ProtectedRoute requireAdmin={false}>
                            <AdminABTesting />
                          </ProtectedRoute>
                        }
                      />
                      
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <VonderFooter />
                </Router>
              </ReviewProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </AlertProvider>
    </ThemeProvider>
  )
}
