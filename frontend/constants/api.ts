// API Configuration
export const API_BASE_URL = 'http://10.0.2.2:8080/api'; // Android emulator
// export const API_BASE_URL = 'http://localhost:8080/api'; // iOS simulator
// export const API_BASE_URL = 'http://YOUR_IP:8080/api'; // Physical device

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

