import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '@/services/api';

interface User {
  userId: string;
  name: string;
  phone: string;
  role: 'PASSENGER' | 'DRIVER' | 'COMPANY_ADMIN' | 'SYSTEM_ADMIN';
  requiresPasswordChange: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  login: (phone: string, password: string) => Promise<void>;
  signup: (name: string, phone: string, password: string, otp: string) => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (phone: string, password: string) => {
    try {
      const response = await authApi.login(phone, password);
      const { token, userId, name, role, requiresPasswordChange } = response.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify({
        userId,
        name,
        phone,
        role,
        requiresPasswordChange,
      }));
      
      set({
        token,
        user: { userId, name, phone, role, requiresPasswordChange },
        isAuthenticated: true,
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  signup: async (name: string, phone: string, password: string, otp: string) => {
    try {
      const response = await authApi.signup(name, phone, password, otp);
      const { token, userId, role, requiresPasswordChange } = response.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify({
        userId,
        name,
        phone,
        role,
        requiresPasswordChange,
      }));
      
      set({
        token,
        user: { userId, name, phone, role, requiresPasswordChange },
        isAuthenticated: true,
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Signup failed');
    }
  },

  sendOtp: async (phone: string) => {
    try {
      await authApi.sendOtp(phone);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send OTP');
    }
  },

  verifyOtp: async (phone: string, otp: string) => {
    try {
      const response = await authApi.verifyOtp(phone, otp);
      const { token, userId, name, role, requiresPasswordChange } = response.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify({
        userId,
        name,
        phone,
        role,
        requiresPasswordChange,
      }));
      
      set({
        token,
        user: { userId, name, phone, role, requiresPasswordChange },
        isAuthenticated: true,
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'OTP verification failed');
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  loadStoredAuth: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({
          token,
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    try {
      await authApi.changePassword(currentPassword, newPassword);
      const user = get().user;
      if (user) {
        user.requiresPasswordChange = false;
        await AsyncStorage.setItem('user', JSON.stringify(user));
        set({ user });
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to change password');
    }
  },
}));

