import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@/constants/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      // Navigation to login will be handled by the app
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authApi = {
  sendOtp: (phone: string) => 
    api.post('/auth/otp/send', { phone }),
  
  verifyOtp: (phone: string, otp: string) => 
    api.post('/auth/otp/verify', { phone, otp }),
  
  login: (phone: string, password: string) => 
    api.post('/auth/login', { phone, password }),
  
  signup: (name: string, phone: string, password: string, otp: string) => 
    api.post(`/auth/passenger/signup?otp=${otp}`, { name, phone, password }),
  
  changePassword: (currentPassword: string, newPassword: string) => 
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

// Trips API
export const tripsApi = {
  search: (params: any) => 
    api.post('/trips/search', params),
  
  getById: (id: string) => 
    api.get(`/trips/${id}`),
  
  create: (data: any) => 
    api.post('/driver/trips', data),
  
  update: (id: string, data: any) => 
    api.put(`/driver/trips/${id}`, data),
  
  cancel: (id: string) => 
    api.post(`/driver/trips/${id}/cancel`),
  
  start: (id: string) => 
    api.post(`/driver/trips/${id}/start`),
  
  complete: (id: string) => 
    api.post(`/driver/trips/${id}/complete`),
  
  getDriverTrips: () => 
    api.get('/driver/trips'),
  
  getTripBookings: (id: string) => 
    api.get(`/driver/trips/${id}/bookings`),
};

// Bookings API
export const bookingsApi = {
  create: (tripId: string, seats: number) => 
    api.post('/bookings', { tripId, seats }),
  
  cancel: (id: string) => 
    api.post(`/bookings/${id}/cancel`),
  
  getMyBookings: () => 
    api.get('/bookings'),
  
  getById: (id: string) => 
    api.get(`/bookings/${id}`),
};

// Payments API
export const paymentsApi = {
  create: (bookingId: string, method: 'CASH' | 'VISA' | 'WALLET') => 
    api.post('/payments', { bookingId, method }),
  
  getMyPayments: () => 
    api.get('/payments'),
  
  getById: (id: string) => 
    api.get(`/payments/${id}`),
  
  confirmCash: (bookingId: string) => 
    api.post(`/driver/payments/booking/${bookingId}/confirm-cash`),
};

// Ratings API
export const ratingsApi = {
  create: (tripId: string, score: number, comment?: string) => 
    api.post('/ratings', { tripId, score, comment }),
  
  getMyRatings: () => 
    api.get('/ratings/my'),
  
  getDriverRatings: (driverId: string) => 
    api.get(`/drivers/${driverId}/ratings`),
  
  getDriverAverage: (driverId: string) => 
    api.get(`/drivers/${driverId}/rating-average`),
};

// Notifications API
export const notificationsApi = {
  getAll: () => 
    api.get('/notifications'),
  
  getUnread: () => 
    api.get('/notifications/unread'),
  
  getUnreadCount: () => 
    api.get('/notifications/unread-count'),
  
  markAsRead: (id: string) => 
    api.post(`/notifications/${id}/read`),
  
  markAllAsRead: () => 
    api.post('/notifications/read-all'),
};

// Driver API
export const driverApi = {
  getProfile: () => 
    api.get('/driver/profile'),
  
  updateLocation: (latitude: number, longitude: number) => 
    api.post('/driver/location', { latitude, longitude }),
};

