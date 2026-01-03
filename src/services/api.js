const API_BASE_URL = 'http://localhost:5001/api';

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

// Health check
export const healthCheck = () => apiCall('/health');
