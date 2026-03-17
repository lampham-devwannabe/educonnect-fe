import axios, { type InternalAxiosRequestConfig } from 'axios'
import { getCookie, TOKEN_COOKIE_NAME } from '@/utils/cookies'

// Chat API uses a different base URL
const CHAT_API_BASE_URL =
  import.meta.env.VITE_CHAT_API_URL ||'https://chat.educonnect.dev'

// Create a separate axios instance for chat API
const chatAxiosInstance = axios.create({
  baseURL: CHAT_API_BASE_URL,
  timeout: 30000, // Longer timeout for AI responses
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Request interceptor - add auth token (if available)
chatAxiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add auth token if available (for authenticated users)
    const token =
      getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Add language header from localStorage
    const language = localStorage.getItem('i18nextLng') || 'vi'
    config.headers['Accept-Language'] = language

    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor - basic error handling
chatAxiosInstance.interceptors.response.use(
  response => {
    return response
  },
  error => {
    // Log error but don't handle token refresh (chat API might have different auth)
    console.error('Chat API error:', error)
    return Promise.reject(error)
  }
)

export default chatAxiosInstance

