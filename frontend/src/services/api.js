// D:\ecommerence ashia\project1\frontend\src\services\api.js
const API_BASE_URL = import.meta.env.VITE_BASE_URL;

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Something went wrong');
  }
  return response.json();
};

export const apiService = {
  // Order APIs
  async createOrder(orderData) {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });
    return handleResponse(response);
  },

  async updateOrderStatus(orderId, statusData) {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(statusData),
    });
    return handleResponse(response);
  },

  async getOrders(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/orders?${queryParams}`);
    return handleResponse(response);
  },

  async getOrder(orderId) {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}`);
    return handleResponse(response);
  },

  // User-specific order APIs
  async getUserOrders(email, filters = {}) {
    const queryParams = new URLSearchParams({ email, ...filters }).toString();
    const response = await fetch(`${API_BASE_URL}/users/orders?${queryParams}`);
    return handleResponse(response);
  },

  // Product APIs
  async getProducts(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/products?${queryParams}`);
    return handleResponse(response);
  },

  async createProduct(productData) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(productData),
    });
    return handleResponse(response);
  },

  async updateProduct(productId, productData) {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(productData),
    });
    return handleResponse(response);
  },

  async deleteProduct(productId) {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  // Dashboard APIs
  async getDashboardStats() {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    return handleResponse(response);
  },

  // User APIs
  async getUsers(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/users?${queryParams}`);
    return handleResponse(response);
  },

  // Health check
  async healthCheck() {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
    return handleResponse(response);
  },

  // Test connection
  async testConnection() {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/`);
    return handleResponse(response);
  }
};