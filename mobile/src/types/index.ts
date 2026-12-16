// User types
export type UserRole = 'consumer' | 'cart_owner' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

// Cart types
export type CartStatus = 'pending' | 'approved' | 'rejected';
export type FoodCategory = 'indian' | 'chinese' | 'fast_food' | 'beverages' | 'desserts' | 'street_snacks' | 'healthy' | 'other';

export interface Cart {
  id: string;
  owner_id: string;
  name: string;
  description?: string;
  food_category: FoodCategory;
  photos: string[];
  is_open: boolean;
  latitude?: number;
  longitude?: number;
  status: CartStatus;
  average_rating: number;
  total_ratings: number;
  distance?: number;
  created_at: string;
  updated_at: string;
}

// Menu Item types
export interface MenuItem {
  id: string;
  cart_id: string;
  name: string;
  description?: string;
  price: number;
  photo_url?: string;
  is_available: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// Rating types
export interface Rating {
  id: string;
  cart_id: string;
  user_id: string;
  rating: number;
  review_text?: string;
  user_name?: string;
  created_at: string;
  updated_at: string;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  approval_code?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// API Request/Response types
export interface CreateCartRequest {
  name: string;
  description?: string;
  food_category: FoodCategory;
  approval_code?: string;
}

export interface UpdateCartLocationRequest {
  latitude: number;
  longitude: number;
}

export interface SearchCartsRequest {
  latitude: number;
  longitude: number;
  radius?: number;
  food_category?: FoodCategory;
}

export interface CreateMenuItemRequest {
  name: string;
  description?: string;
  price: number;
  display_order?: number;
}

export interface UpdateMenuItemRequest {
  name?: string;
  description?: string;
  price?: number;
  is_available?: boolean;
  display_order?: number;
}

export interface CreateRatingRequest {
  rating: number;
  review_text?: string;
}

export interface ApiError {
  error: string;
}

export interface ApiSuccess {
  message: string;
  data?: any;
}

// Location types
export interface Location {
  latitude: number;
  longitude: number;
}

export interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}
