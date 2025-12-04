import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('growmart_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('growmart_token');
      localStorage.removeItem('growmart_user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export interface LoginData {
  email: string;
  password: string;
  role: 'shopkeeper' | 'customer';
}

export interface RegisterData extends LoginData {
  name: string;
}

export interface ProductData {
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: string;
  lowStockThreshold: number;
  image?: string;
}

// Auth API
export const authAPI = {
  login: async (data: LoginData) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  
  register: async (data: RegisterData) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

// Products API
export const productsAPI = {
  getAll: async () => {
    const response = await api.get('/products');
    return response.data;
  },
  
  getByShop: async (shopId: string) => {
    const response = await api.get(`/products/shop/${shopId}`);
    return response.data;
  },
  
  create: async (data: ProductData) => {
    const response = await api.post('/products', data);
    return response.data;
  },
  
  update: async (id: string, data: Partial<ProductData>) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

// Shops API
export const shopsAPI = {
  getAll: async () => {
    const response = await api.get('/shops');
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/shops/${id}`);
    return response.data;
  },
  
  getAnalytics: async () => {
    const response = await api.get('/shops/analytics');
    return response.data;
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },
  
  markAsRead: async (id: string) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },
};

// Upload API
export const uploadAPI = {
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default api;