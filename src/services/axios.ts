import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { getCookie, setCookie, TOKEN_COOKIE_NAME } from '@/utils/cookies'

let isRefreshing = false
let failedQueue: any[] = []

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://api.educonnect.dev/api'
const REFRESH_ENDPOINT = `${API_BASE_URL}/auth/refresh`

const ERROR_CODES = {
  EMAIL_NOT_VERIFIED: 4001,
  UNAUTHENTICATED: 1001,
  UNAUTHORIZED: 1002,
} as const

// Process the queue of failed requests
const processQueue = (
  error: AxiosError | null,
  token: string | null = null
) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

const instance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Request interceptor - add auth token
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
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

// Response interceptor - handle token refresh
instance.interceptors.response.use(
  response => {
    return response
  },
  async error => {
    const originalRequest = error.config

    const responseData = error.response?.data
    const errorCode = responseData?.code

    if (
      error.response?.status === 403 &&
      (errorCode === ERROR_CODES.EMAIL_NOT_VERIFIED ||
        responseData?.message === 'error.email.not.verified')
    ) {
      console.log('Request blocked: Email not verified')
      return Promise.reject(error)
    }

    const isPublicRoute = originalRequest.headers?.['x-public-route'] === 'true'

    // For public routes, just return the error without refresh attempt
    if (isPublicRoute) {
      return Promise.reject(error)
    }

    if (originalRequest._retry || error.response?.status !== 401) {
      return Promise.reject(error)
    }

    // Skip refresh cho auth endpoints
    if (
      originalRequest.url?.includes('/auth/token') ||
      originalRequest.url?.includes('/auth/refresh') ||
      originalRequest.url?.includes('/auth/introspect')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    if (!isRefreshing) {
      isRefreshing = true

      try {
        const currentToken =
          getCookie(TOKEN_COOKIE_NAME) ||
          sessionStorage.getItem(TOKEN_COOKIE_NAME)

        if (!currentToken) {
          throw new Error('No token available')
        }

        const isInCookie = !!getCookie(TOKEN_COOKIE_NAME)
        const isInSession = !!sessionStorage.getItem(TOKEN_COOKIE_NAME)

        const response = await axios.post(REFRESH_ENDPOINT, {
          token: currentToken,
        })

        if (response.data.code === 1000 && response.data.result?.token) {
          const newToken = response.data.result.token

          if (isInCookie) {
            setCookie(TOKEN_COOKIE_NAME, newToken)
          } else if (isInSession) {
            sessionStorage.setItem(TOKEN_COOKIE_NAME, newToken)
          }

          originalRequest.headers.Authorization = `Bearer ${newToken}`
          processQueue(null, newToken)
          return instance(originalRequest)
        } else {
          throw new Error('Failed to refresh token')
        }
      } catch (refreshError: any) {
        const refreshErrorCode = refreshError.response?.data?.code
        if (
          refreshError.response?.status === 403 &&
          (refreshErrorCode === ERROR_CODES.EMAIL_NOT_VERIFIED ||
            refreshError.response?.data?.message === 'error.email.not.verified')
        ) {
          console.log('Refresh blocked: Email not verified')
          processQueue(refreshError as AxiosError, null)
          return Promise.reject(refreshError)
        }

        setCookie(TOKEN_COOKIE_NAME, '', -1)
        sessionStorage.removeItem(TOKEN_COOKIE_NAME)
        processQueue(refreshError as AxiosError, null)

        // Define page type patterns
        const currentPath = window.location.pathname

        const authPages = [
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
        ]
        const publicPages = [
          '/courses',
          '/course/',
          '/tutors',
          '/tutor/',
          '/syllabus',
          '/booking/',
        ]
        const homePages = ['/']

        // Check if current path matches any pattern
        const isAuthPage = authPages.some(page => currentPath.startsWith(page))
        const isPublicPage = publicPages.some(page =>
          currentPath.startsWith(page)
        )
        const isHomePage = homePages.includes(currentPath)

        // Only redirect to login if not on exempted pages
        if (!isAuthPage && !isPublicPage && !isHomePage) {
          console.log('Redirecting to login due to token refresh failure')
          window.location.href = '/login'
        }

        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    } else {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(instance(originalRequest))
          },
          reject: (err: AxiosError) => {
            reject(err)
          },
        })
      })
    }
  }
)

export default instance
