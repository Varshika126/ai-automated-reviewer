import axios from 'axios'
import toast from 'react-hot-toast'

const normalizeApiBaseUrl = (baseUrl) => {
  if (!baseUrl || typeof baseUrl !== 'string') return '/api'

  let normalized = baseUrl.trim()

  // Remove trailing slash
  if (normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1)
  }

  // If the configured backend URL is a root URL, append /api
  if (!normalized.endsWith('/api')) {
    normalized = `${normalized}/api`
  }

  return normalized
}

const BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL) || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong'

    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/login'
      }
    } else if (error.response?.status === 429) {
      toast.error('Too many requests. Please slow down.')
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again.')
    }

    return Promise.reject({ ...error, message })
  }
)

export default api
