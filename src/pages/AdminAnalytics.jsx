import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import PageLayout from '../components/PageLayout';
import AdminSidebar from '../components/AdminSidebar';
import api from '../services/api';

export default function AdminAnalytics() {
  const { user, token } = useAuth();
  const { showAlert } = useAlert();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMetric, setSelectedMetric] = useState('users');
  const [dateRange, setDateRange] = useState(30);

  // Check admin access
  useEffect(() => {
    if (user && !user.isAdmin && user.role !== 'super_admin') {
      showAlert('You do not have permission to access analytics', 'error');
      window.location.href = '/';
    }
  }, [user]);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/analytics/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(response.data.stats);
        setError(null);
      } catch (err) {
        const message = err.response?.data?.error || 'Failed to load analytics';
        setError(message);
        showAlert(message, 'error');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchStats();
    }
  }, [token]);

  // Refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (token && activeTab === 'overview') {
        api.get('/api/analytics/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        }).then(response => setStats(response.data.stats))
          .catch(err => console.error('Analytics refresh failed:', err));
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [token, activeTab]);

  if (!user?.isAdmin && user?.role !== 'super_admin') {
    return null;
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="mb-4 inline-block">
              <div className="w-12 h-12 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-600">Loading analytics dashboard...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-600 text-lg">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  const { summary = {}, topProducts = [], topPages = [], eventsTrend = [], usersTrend = [], revenueTrend = [] } = stats || {};

  return (
    <PageLayout>
      <div className="flex gap-6 p-6 max-w-7xl mx-auto">
        {/* Sidebar */}
        <AdminSidebar />

        {/* Main Content */}
        <div className="flex-1">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
            <p className="text-gray-600">Real-time insights into your store's performance</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-3 font-medium border-b-2 transition ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-4 py-3 font-medium border-b-2 transition ${
                activeTab === 'events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📈 Events & Trends
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-3 font-medium border-b-2 transition ${
                activeTab === 'products'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              🛍️ Products
            </button>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Summary Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Events</p>
                      <p className="text-3xl font-bold text-gray-900">{summary.totalEvents?.toLocaleString()}</p>
                      <p className="text-xs text-gray-500 mt-2">Last 30 days</p>
                    </div>
                    <span className="text-2xl">📊</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Conversion Rate</p>
                      <p className="text-3xl font-bold text-gray-900">{summary.purchaseConversion}%</p>
                      <p className="text-xs text-gray-500 mt-2">Purchase / Views</p>
                    </div>
                    <span className="text-2xl">🎯</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Unique Users</p>
                      <p className="text-3xl font-bold text-gray-900">{summary.uniqueUsers?.toLocaleString()}</p>
                      <p className="text-xs text-gray-500 mt-2">Logged in users</p>
                    </div>
                    <span className="text-2xl">👥</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Avg Session</p>
                      <p className="text-3xl font-bold text-gray-900">{summary.avgSessionDuration}ms</p>
                      <p className="text-xs text-gray-500 mt-2">Duration</p>
                    </div>
                    <span className="text-2xl">⏱️</span>
                  </div>
                </div>
              </div>

              {/* Charts placeholder for future implementation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Events Trend</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded text-gray-500">
                    Chart visualization (events over 30 days)
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded text-gray-500">
                    Chart visualization (revenue over 30 days)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Events & Trends Tab */}
          {activeTab === 'events' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Products */}
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">🏆 Top Products</h3>
                  <div className="space-y-3">
                    {topProducts && topProducts.length > 0 ? (
                      topProducts.map((product, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                          <div className="flex items-center gap-3 flex-1">
                            <span className="text-sm font-bold text-blue-600 w-6">{index + 1}</span>
                            <span className="text-sm text-gray-900 flex-1 truncate">{product.name}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{product.views} views</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No data available</p>
                    )}
                  </div>
                </div>

                {/* Top Pages */}
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">📄 Top Pages</h3>
                  <div className="space-y-3">
                    {topPages && topPages.length > 0 ? (
                      topPages.map((page, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <span className="text-sm font-bold text-blue-600 w-6">{index + 1}</span>
                            <span className="text-sm text-gray-900 flex-1 truncate">{page.page}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{page.views} views</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No data available</p>
                    )}
                  </div>
                </div>
              </div>

              {/* User Signups Trend */}
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 User Signups Trend</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded text-gray-500">
                  Chart visualization (new signups over 30 days)
                </div>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Product Performance</h3>
              <p className="text-gray-600 mb-6">View detailed analytics for individual products</p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center text-gray-600">
                <p>Select a product to view its detailed analytics including views, purchases, and conversion rates</p>
                <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                  View All Products
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
