const API_BASE_URL = 'http://localhost:5001/api';

export const asArray = (value, ...keys) => {
  if (Array.isArray(value)) return value
  for (const key of keys) {
    if (Array.isArray(value?.[key])) return value[key]
  }
  for (const key of ['data', 'items', 'products', 'orders', 'categories', 'variants', 'experiments', 'revisions', 'timeline']) {
    if (Array.isArray(value?.[key])) return value[key]
  }
  return []
}

export const asObject = (value, fallback = {}) => value && typeof value === 'object' && !Array.isArray(value) ? value : fallback

// Helper to get token from localStorage
const getToken = () => localStorage.getItem('authToken');

// Helper to make API requests
const apiCall = async (endpoint, options = {}) => {
  const { method = 'GET', body = null, requiresAuth = false } = options;
  
  const headers = {
    'Content-Type': 'application/json',
  };

  if (requiresAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'API Error');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth endpoints
export const authAPI = {
  register: (userData) => apiCall('/auth/register', {
    method: 'POST',
    body: userData,
  }),
  
  login: (credentials) => apiCall('/auth/login', {
    method: 'POST',
    body: credentials,
  }),
  
  getCurrentUser: () => apiCall('/auth/me', {
    method: 'GET',
    requiresAuth: true,
  }),
};

// Product endpoints
export const productAPI = {
  getAll: (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return apiCall(`/products${query ? '?' + query : ''}`);
  },
  
  getById: (id) => apiCall(`/products/${id}`),
  
  getOne: (id) => apiCall(`/products/${id}`),
  
  create: (productData) => apiCall('/products', {
    method: 'POST',
    body: productData,
    requiresAuth: true,
  }),
  
  update: (id, productData) => apiCall(`/products/${id}`, {
    method: 'PUT',
    body: productData,
    requiresAuth: true,
  }),
  
  delete: (id) => apiCall(`/products/${id}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),

  // Variant methods
  getVariants: (productId) => apiCall(`/products/${productId}/variants`),
  
  getVariant: (productId, variantId) => apiCall(`/products/${productId}/variants/${variantId}`),
  
  createVariant: (productId, variantData) => apiCall(`/products/${productId}/variants`, {
    method: 'POST',
    body: variantData,
    requiresAuth: true,
  }),
  
  updateVariant: (productId, variantId, variantData) => apiCall(`/products/${productId}/variants/${variantId}`, {
    method: 'PUT',
    body: variantData,
    requiresAuth: true,
  }),
  
  deleteVariant: (productId, variantId) => apiCall(`/products/${productId}/variants/${variantId}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),
  
  batchCreateVariants: (productId, variantsData) => apiCall(`/products/${productId}/variants/batch`, {
    method: 'POST',
    body: { variants: variantsData },
    requiresAuth: true,
  }),
  
  checkVariantStock: (productId, sizeColor) => apiCall(`/products/${productId}/variants/check-stock`, {
    method: 'POST',
    body: sizeColor,
    requiresAuth: false,
  }),

  // Draft management methods
  getDrafts: (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return apiCall(`/products/drafts${query ? '?' + query : ''}`);
  },

  saveDraft: (productData) => apiCall('/products/save-draft', {
    method: 'POST',
    body: productData,
    requiresAuth: true,
  }),

  publish: (id) => apiCall(`/products/${id}/publish`, {
    method: 'POST',
    requiresAuth: true,
  }),

  unpublish: (id) => apiCall(`/products/${id}/unpublish`, {
    method: 'POST',
    requiresAuth: true,
  }),

  // Revision history methods
  getRevisions: (id, filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return apiCall(`/products/${id}/revisions${query ? '?' + query : ''}`, {
      requiresAuth: true,
    });
  },

  getRevision: (id, revisionNumber) => apiCall(`/products/${id}/revisions/${revisionNumber}`, {
    requiresAuth: true,
  }),

  compareRevisions: (id, revisionNumber, compareNumber) => apiCall(
    `/products/${id}/revisions/${revisionNumber}/compare/${compareNumber}`,
    { requiresAuth: true }
  ),

  restoreRevision: (id, revisionNumber) => apiCall(`/products/${id}/revisions/${revisionNumber}/restore`, {
    method: 'POST',
    requiresAuth: true,
  }),

  getRevisionTimeline: (id) => apiCall(`/products/${id}/revision-timeline`, {
    requiresAuth: true,
  }),

  createInitialRevision: (id) => apiCall(`/products/${id}/create-initial-revision`, {
    method: 'POST',
    requiresAuth: true,
  }),
};

// Order endpoints
export const orderAPI = {
  create: (orderData) => apiCall('/orders', {
    method: 'POST',
    body: orderData,
    requiresAuth: true,
  }),
  
  getAll: () => apiCall('/orders', { requiresAuth: true }),
};

// Site Content endpoints
export const siteContentAPI = {
  getAll: () => apiCall('/site-content'),
  
  getSection: (section) => apiCall(`/site-content/${section}`),
  
  updateAll: (contentData) => apiCall('/site-content', {
    method: 'PUT',
    body: contentData,
    requiresAuth: true,
  }),
  
  updateSection: (section, sectionData) => apiCall(`/site-content/${section}`, {
    method: 'PATCH',
    body: sectionData,
    requiresAuth: true,
  }),
  
  resetSection: (section) => apiCall(`/site-content/reset/${section}`, {
    method: 'POST',
    requiresAuth: true,
  }),
};

// Upload endpoints
export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const token = getToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(`${API_BASE_URL}/upload/image`, {
      method: 'POST',
      headers,
      body: formData,
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((data) => {
            throw new Error(data.message || 'Upload failed');
          });
        }
        return res.json();
      })
      .catch((error) => {
        console.error('Upload Error:', error);
        throw error;
      });
  },

  uploadMultipleImages: (files) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });
    
    const token = getToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(`${API_BASE_URL}/upload/images`, {
      method: 'POST',
      headers,
      body: formData,
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((data) => {
            throw new Error(data.message || 'Upload failed');
          });
        }
        return res.json();
      })
      .catch((error) => {
        console.error('Upload Error:', error);
        throw error;
      });
  },

  deleteImage: (filename) => apiCall(`/upload/${filename}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),
};

// Import endpoints
export const importAPI = {
  upload: async (formData) => {
    const token = getToken();
    const headers = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/import/csv`, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }

      return data;
    } catch (error) {
      console.error('Upload Error:', error);
      throw error;
    }
  },

  preview: async (formData) => {
    const token = getToken();
    const headers = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/import/preview`, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Preview failed');
      }

      return data;
    } catch (error) {
      console.error('Preview Error:', error);
      throw error;
    }
  },

  downloadTemplate: () => {
    window.location.href = `${API_BASE_URL}/import/template`;
  },
};

// Category endpoints
export const categoryAPI = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/categories${queryString ? '?' + queryString : ''}`, {
      method: 'GET',
    });
  },

  getActive: () => apiCall('/categories/active', {
    method: 'GET',
  }),

  getBySlug: (slug) => apiCall(`/categories/${slug}`, {
    method: 'GET',
  }),

  create: (categoryData) => apiCall('/categories', {
    method: 'POST',
    body: categoryData,
    requiresAuth: true,
  }),

  update: (slug, categoryData) => apiCall(`/categories/${slug}`, {
    method: 'PUT',
    body: categoryData,
    requiresAuth: true,
  }),

  delete: (slug) => apiCall(`/categories/${slug}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),

  reorder: (categories) => apiCall('/categories/reorder', {
    method: 'POST',
    body: categories,
    requiresAuth: true,
  }),
};

// Health check
export const healthCheck = () => apiCall('/health');

// Cart endpoints
export const cartAPI = {
  get: () => apiCall('/cart', { requiresAuth: true }),
  add: (productId, quantity = 1) => apiCall('/cart/items', {
    method: 'POST',
    body: { productId, quantity },
    requiresAuth: true,
  }),
  update: (itemId, quantity) => apiCall(`/cart/items/${itemId}`, {
    method: 'PUT',
    body: { quantity },
    requiresAuth: true,
  }),
  remove: (itemId) => apiCall(`/cart/items/${itemId}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),
  clear: () => apiCall('/cart/clear', {
    method: 'DELETE',
    requiresAuth: true,
  }),
};

// Review endpoints
export const reviewAPI = {
  getAll: (productId) => apiCall(`/reviews?productId=${productId}`),
  create: (reviewData) => apiCall('/reviews', {
    method: 'POST',
    body: reviewData,
    requiresAuth: true,
  }),
  update: (reviewId, reviewData) => apiCall(`/reviews/${reviewId}`, {
    method: 'PUT',
    body: reviewData,
    requiresAuth: true,
  }),
  delete: (reviewId) => apiCall(`/reviews/${reviewId}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),
};

// Wishlist endpoints
export const wishlistAPI = {
  getAll: () => apiCall('/wishlist', { requiresAuth: true }),
  add: (productId) => apiCall('/wishlist/items', {
    method: 'POST',
    body: { productId },
    requiresAuth: true,
  }),
  remove: (productId) => apiCall(`/wishlist/items/${productId}`, {
    method: 'DELETE',
    requiresAuth: true,
  }),
  clear: () => apiCall('/wishlist/clear', {
    method: 'DELETE',
    requiresAuth: true,
  }),
};

// Analytics endpoints
export const analyticsAPI = {
  getStats: () => apiCall('/analytics/stats', { requiresAuth: true }),
  getProductAnalytics: (productId) => apiCall(`/analytics/products/${productId}`, { requiresAuth: true }),
};

// Search endpoints
export const searchAPI = {
  search: (query) => apiCall(`/search?q=${encodeURIComponent(query)}`),
  quickSearch: (query) => apiCall(`/search/quick?q=${encodeURIComponent(query)}`),
};

// Default export for backward compatibility
export default {
  authAPI,
  productAPI,
  cartAPI,
  orderAPI,
  reviewAPI,
  wishlistAPI,
  analyticsAPI,
  searchAPI,
  importAPI,
  healthCheck,
};
