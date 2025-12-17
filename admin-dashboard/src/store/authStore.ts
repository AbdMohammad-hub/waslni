import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

interface User {
  userId: string
  name: string
  phone: string
  role: string
  companyId?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (phone: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (phone: string, password: string) => {
        const response = await api.post('/auth/login', { phone, password })
        const { token, userId, name, role } = response.data
        
        set({
          token,
          user: { userId, name, phone, role },
          isAuthenticated: true,
        })
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
      },
    }),
    {
      name: 'waselni-admin-auth',
    }
  )
)

