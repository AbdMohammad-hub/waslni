import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('waselni-admin-auth')
  if (stored) {
    const { state } = JSON.parse(stored)
    if (state?.token) {
      config.headers.Authorization = `Bearer ${state.token}`
    }
  }
  return config
})

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('waselni-admin-auth')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export default api

// API Functions
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getDrivers: () => api.get('/admin/drivers'),
  getPendingDrivers: () => api.get('/admin/drivers/pending'),
  approveDriver: (id: string) => api.post(`/admin/drivers/${id}/approve`),
  rejectDriver: (id: string) => api.post(`/admin/drivers/${id}/reject`),
}

export const companyApi = {
  getAll: () => api.get('/admin/companies'),
  getById: (id: string) => api.get(`/admin/companies/${id}`),
  create: (data: any) => api.post('/admin/companies', data),
  update: (id: string, data: any) => api.put(`/admin/companies/${id}`, data),
  deactivate: (id: string) => api.post(`/admin/companies/${id}/deactivate`),
  activate: (id: string) => api.post(`/admin/companies/${id}/activate`),
}

export const companyAdminApi = {
  getDrivers: () => api.get('/company/drivers'),
  createDriver: (data: any) => api.post('/company/drivers', data),
  approveDriver: (id: string) => api.post(`/company/drivers/${id}/approve`),
  rejectDriver: (id: string) => api.post(`/company/drivers/${id}/reject`),
  getTrips: () => api.get('/company/trips'),
  getRatings: () => api.get('/company/ratings'),
}

