import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  User,
  Cart,
  MenuItem,
  Rating,
  CreateCartRequest,
  UpdateCartLocationRequest,
  SearchCartsRequest,
  CreateMenuItemRequest,
  UpdateMenuItemRequest,
  CreateRatingRequest,
} from '../types';

// API Configuration
// Update this IP address to your computer's local IP if testing on a physical device
// For emulator/simulator, use localhost
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8015/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to add token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage
      await AsyncStorage.multiRemove(['auth_token', 'auth_user']);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    try {
      console.log('🔐 Attempting login with:', { email: data.email });
      console.log('📡 API URL:', API_BASE_URL + '/auth/login');
      const response = await api.post('/auth/login', data);
      console.log('✅ Login successful:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Login error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        code: error.code,
      });
      throw error;
    }
  },

  register: async (data: RegisterRequest): Promise<{ message: string; data: User }> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

// Cart API
export const cartApi = {
  createCart: async (data: CreateCartRequest): Promise<Cart> => {
    const response = await api.post('/carts', data);
    return response.data.data;
  },

  getMyCart: async (): Promise<Cart> => {
    const response = await api.get('/carts/my/cart');
    return response.data;
  },

  getCartById: async (cartId: string): Promise<Cart> => {
    const response = await api.get(`/carts/${cartId}`);
    return response.data;
  },

  updateCart: async (cartId: string, data: Partial<CreateCartRequest>): Promise<Cart> => {
    const response = await api.put(`/carts/${cartId}`, data);
    return response.data.data;
  },

  updateLocation: async (cartId: string, data: UpdateCartLocationRequest): Promise<void> => {
    await api.put(`/carts/${cartId}/location`, data);
  },

  toggleStatus: async (cartId: string, isOpen: boolean): Promise<void> => {
    await api.put(`/carts/${cartId}/status`, { is_open: isOpen });
  },

  searchCarts: async (data: SearchCartsRequest): Promise<Cart[]> => {
    const response = await api.post('/carts/search', data);
    return response.data;
  },

  getMenu: async (cartId: string): Promise<MenuItem[]> => {
    const response = await api.get(`/carts/${cartId}/menu`);
    return response.data;
  },
};

// Menu API
export const menuApi = {
  createMenuItem: async (cartId: string, data: CreateMenuItemRequest): Promise<MenuItem> => {
    const response = await api.post(`/carts/${cartId}/menu`, data);
    return response.data.data;
  },

  updateMenuItem: async (cartId: string, itemId: string, data: UpdateMenuItemRequest): Promise<MenuItem> => {
    const response = await api.put(`/carts/${cartId}/menu/${itemId}`, data);
    return response.data.data;
  },

  deleteMenuItem: async (cartId: string, itemId: string): Promise<void> => {
    await api.delete(`/carts/${cartId}/menu/${itemId}`);
  },
};

// Rating API
export const ratingApi = {
  createRating: async (cartId: string, data: CreateRatingRequest): Promise<Rating> => {
    const response = await api.post(`/carts/${cartId}/ratings`, data);
    return response.data.data;
  },

  getRatings: async (cartId: string): Promise<Rating[]> => {
    const response = await api.get(`/carts/${cartId}/ratings`);
    return response.data;
  },
};

// Favorites API
export const favoritesApi = {
  getFavorites: async (): Promise<Cart[]> => {
    const response = await api.get('/favorites');
    return response.data;
  },

  addFavorite: async (cartId: string): Promise<void> => {
    await api.post(`/favorites/${cartId}`);
  },

  removeFavorite: async (cartId: string): Promise<void> => {
    await api.delete(`/favorites/${cartId}`);
  },

  checkFavorite: async (cartId: string): Promise<boolean> => {
    const response = await api.get(`/favorites/${cartId}/check`);
    return response.data.is_favorite;
  },
};

// Admin API
export const adminApi = {
  getPendingCarts: async (): Promise<Cart[]> => {
    const response = await api.get('/admin/carts/pending');
    return response.data;
  },

  getAllCarts: async (): Promise<Cart[]> => {
    const response = await api.get('/admin/carts');
    return response.data;
  },

  approveCart: async (cartId: string, status: 'approved' | 'rejected'): Promise<void> => {
    await api.put(`/admin/carts/${cartId}/approve`, { status });
  },

  generateApprovalCodes: async (count: number): Promise<any[]> => {
    const response = await api.post('/admin/approval-codes', { count });
    return response.data.data;
  },

  getApprovalCodes: async (): Promise<any[]> => {
    const response = await api.get('/admin/approval-codes');
    return response.data;
  },
};

export default api;
