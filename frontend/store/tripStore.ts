import { create } from 'zustand';
import { tripsApi, bookingsApi } from '@/services/api';

interface Location {
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
}

interface DriverInfo {
  name: string;
  phone: string;
  carModel: string;
  carColor: string;
  plateNumber: string;
  rating?: number;
}

interface Trip {
  id: string;
  driverId: string;
  companyId: string;
  driver: DriverInfo;
  pickup: Location;
  destination: Location;
  pickupTime: string;
  fare: number;
  totalSeats: number;
  availableSeats: number;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface Booking {
  id: string;
  tripId: string;
  passengerId: string;
  passengerName: string;
  passengerPhone: string;
  seatsBooked: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'PAID' | 'COMPLETED';
  paymentId?: string;
  trip?: Trip;
  createdAt: string;
}

interface TripState {
  trips: Trip[];
  myBookings: Booking[];
  selectedTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
  
  // Search params
  searchParams: {
    pickupLatitude?: number;
    pickupLongitude?: number;
    destinationLatitude?: number;
    destinationLongitude?: number;
    seatsNeeded?: number;
  };
  
  // Actions
  searchTrips: (params?: any) => Promise<void>;
  getTripById: (id: string) => Promise<Trip>;
  bookTrip: (tripId: string, seats: number) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  getMyBookings: () => Promise<void>;
  setSearchParams: (params: any) => void;
  clearError: () => void;
  
  // Driver actions
  driverTrips: Trip[];
  createTrip: (data: any) => Promise<void>;
  startTrip: (tripId: string) => Promise<void>;
  completeTrip: (tripId: string) => Promise<void>;
  cancelTrip: (tripId: string) => Promise<void>;
  getDriverTrips: () => Promise<void>;
  getTripBookings: (tripId: string) => Promise<Booking[]>;
}

export const useTripStore = create<TripState>((set, get) => ({
  trips: [],
  myBookings: [],
  selectedTrip: null,
  isLoading: false,
  error: null,
  searchParams: {},
  driverTrips: [],

  searchTrips: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const searchParams = { ...get().searchParams, ...params };
      const response = await tripsApi.search(searchParams);
      set({ trips: response.data, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to search trips',
        isLoading: false 
      });
    }
  },

  getTripById: async (id: string) => {
    const response = await tripsApi.getById(id);
    set({ selectedTrip: response.data });
    return response.data;
  },

  bookTrip: async (tripId: string, seats: number) => {
    set({ isLoading: true, error: null });
    try {
      await bookingsApi.create(tripId, seats);
      await get().getMyBookings();
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to book trip',
        isLoading: false 
      });
      throw error;
    }
  },

  cancelBooking: async (bookingId: string) => {
    set({ isLoading: true, error: null });
    try {
      await bookingsApi.cancel(bookingId);
      await get().getMyBookings();
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to cancel booking',
        isLoading: false 
      });
      throw error;
    }
  },

  getMyBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await bookingsApi.getMyBookings();
      set({ myBookings: response.data, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to get bookings',
        isLoading: false 
      });
    }
  },

  setSearchParams: (params) => {
    set({ searchParams: { ...get().searchParams, ...params } });
  },

  clearError: () => set({ error: null }),

  // Driver actions
  createTrip: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await tripsApi.create(data);
      await get().getDriverTrips();
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to create trip',
        isLoading: false 
      });
      throw error;
    }
  },

  startTrip: async (tripId: string) => {
    set({ isLoading: true, error: null });
    try {
      await tripsApi.start(tripId);
      await get().getDriverTrips();
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to start trip',
        isLoading: false 
      });
      throw error;
    }
  },

  completeTrip: async (tripId: string) => {
    set({ isLoading: true, error: null });
    try {
      await tripsApi.complete(tripId);
      await get().getDriverTrips();
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to complete trip',
        isLoading: false 
      });
      throw error;
    }
  },

  cancelTrip: async (tripId: string) => {
    set({ isLoading: true, error: null });
    try {
      await tripsApi.cancel(tripId);
      await get().getDriverTrips();
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to cancel trip',
        isLoading: false 
      });
      throw error;
    }
  },

  getDriverTrips: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await tripsApi.getDriverTrips();
      set({ driverTrips: response.data, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to get trips',
        isLoading: false 
      });
    }
  },

  getTripBookings: async (tripId: string) => {
    const response = await tripsApi.getTripBookings(tripId);
    return response.data;
  },
}));

