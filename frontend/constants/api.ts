import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Get the local IP from Expo's dev server (works for physical devices)
const getLocalIP = (): string => {
  const debuggerHost = Constants.expoConfig?.hostUri ?? Constants.manifest2?.extra?.expoGo?.debuggerHost;
  if (debuggerHost) {
    return debuggerHost.split(':')[0]; // Extract IP from "192.168.1.7:8081"
  }
  return 'localhost';
};

// API Configuration - automatically detects the right URL
const getBaseUrl = (): string => {
  if (__DEV__) {
    const localIP = getLocalIP();
    
    // Android emulator uses 10.0.2.2 to reach host localhost
    if (Platform.OS === 'android' && localIP === 'localhost') {
      return 'http://10.0.2.2:8080/api';
    }
    
    // Physical device or iOS simulator
    return `http://${localIP}:8080/api`;
  }
  
  // Production URL (update this when you deploy)
  return 'https://your-production-api.com/api';
};

export const API_BASE_URL = getBaseUrl();

export const ENDPOINTS = {
  // Auth
  AUTH: {
    SEND_OTP: '/auth/otp/send',
    VERIFY_OTP: '/auth/otp/verify',
    LOGIN: '/auth/login',
    SIGNUP: '/auth/passenger/signup',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  // Trips
  TRIPS: {
    SEARCH: '/trips/search',
    GET: (id: string) => `/trips/${id}`,
    CREATE: '/driver/trips',
    UPDATE: (id: string) => `/driver/trips/${id}`,
    CANCEL: (id: string) => `/driver/trips/${id}/cancel`,
    START: (id: string) => `/driver/trips/${id}/start`,
    COMPLETE: (id: string) => `/driver/trips/${id}/complete`,
    DRIVER_TRIPS: '/driver/trips',
    TRIP_BOOKINGS: (id: string) => `/driver/trips/${id}/bookings`,
  },
  // Bookings
  BOOKINGS: {
    CREATE: '/bookings',
    CANCEL: (id: string) => `/bookings/${id}/cancel`,
    MY_BOOKINGS: '/bookings',
    GET: (id: string) => `/bookings/${id}`,
  },
  // Payments
  PAYMENTS: {
    CREATE: '/payments',
    MY_PAYMENTS: '/payments',
    GET: (id: string) => `/payments/${id}`,
    CONFIRM_CASH: (bookingId: string) => `/driver/payments/booking/${bookingId}/confirm-cash`,
  },
  // Ratings
  RATINGS: {
    CREATE: '/ratings',
    MY_RATINGS: '/ratings/my',
    DRIVER_RATINGS: (driverId: string) => `/drivers/${driverId}/ratings`,
    DRIVER_AVERAGE: (driverId: string) => `/drivers/${driverId}/rating-average`,
  },
  // Notifications
  NOTIFICATIONS: {
    LIST: '/notifications',
    UNREAD: '/notifications/unread',
    UNREAD_COUNT: '/notifications/unread-count',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
  },
  // Driver
  DRIVER: {
    PROFILE: '/driver/profile',
    UPDATE_LOCATION: '/driver/location',
  },
};

