import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from '@/services/axios'
import { useAppDispatch } from '@/redux/hook'
import { setUser, setLoading, clearUser } from '@/redux/userSlice'
import {
  getCookie,
  setCookie,
  deleteCookie,
  TOKEN_COOKIE_NAME,
  REMEMBER_ME_COOKIE_NAME,
} from '@/utils/cookies'
import { useTokenValidator } from '@/hooks/useTokenValidator'
import { logout as authLogout } from '@/services/auth'

interface AuthContextType {
  isAuthenticated: boolean
  isLoading: boolean
  userData: any | null
  token: string | null
  emailVerified: boolean //  Added
  login: (
    username: string,
    password: string,
    rememberMe: boolean
  ) => Promise<any>
  logout: () => Promise<void>
  refreshUserToken: () => Promise<boolean>
  register: (authData: RegisterFormData) => Promise<any>
  resendVerificationEmail: () => Promise<boolean> //  Added
  updateEmailVerificationStatus: (verified: boolean) => void //  Added
}

export interface RegisterFormData {
  firstName: string
  lastName: string
  username: string
  email: string
  password: string
  phoneNumber: string
  address: string
  dob: string | null
  roleName: string
  loginType: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const validateToken = async (token: string): Promise<{ isValid: boolean }> => {
  try {
    if (!token || !token.trim()) {
      return { isValid: false }
    }

    const response = await axios.post('/auth/introspect', { token })

    return {
      isValid:
        response.data.code === 1000 && response.data.result?.valid === true,
    }
  } catch (error: any) {
    console.error('Token validation error:', error)
    if (error.response?.status === 403 && error.response?.data.code === 4001) {
      throw error
    }
    return { isValid: false }
  }
}

const refreshToken = async (token: string): Promise<string | null> => {
  try {
    if (!token) {
      return null
    }

    const response = await axios.post('/auth/refresh', { token })

    if (response.data.code === 1000 && response.data.result?.token) {
      const newToken = response.data.result.token

      // Preserve the remember preference
      const isRemembered = getCookie(REMEMBER_ME_COOKIE_NAME) === 'true'
      if (isRemembered) {
        setCookie(TOKEN_COOKIE_NAME, newToken, 7)
      } else {
        setCookie(TOKEN_COOKIE_NAME, newToken, 'session')
      }

      return newToken
    }

    return null
  } catch (error: any) {
    console.error('Token refresh error:', error)
    if (error.response?.status === 403 && error.response?.data.code === 4001) {
      throw error
    }
    return null
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [userData, setUserData] = useState<any | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [emailVerified, setEmailVerified] = useState<boolean>(false) //  Added

  const dispatch = useAppDispatch()

  useTokenValidator(30)

  const getCurrentToken = () => {
    return getCookie(TOKEN_COOKIE_NAME)
  }

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true)

      try {
        const currentToken = getCurrentToken()

        if (!currentToken) {
          setIsAuthenticated(false)
          setToken(null)
          setEmailVerified(false)
          dispatch(clearUser())
          setIsLoading(false)
          return
        }

        setToken(currentToken)

        try {
          const { isValid } = await validateToken(currentToken)

          if (isValid) {
            setIsAuthenticated(true)
            await fetchUserInfo()
            setIsLoading(false)
            return
          }
        } catch (validationError: any) {
          //  Check nếu lỗi do email chưa verify
          const errorCode = validationError.response?.data?.code
          if (
            validationError.response?.status === 403 &&
            (errorCode === 4001 ||
              validationError.response?.data?.message ===
                'error.email.not.verified')
          ) {
            // Email chưa verify nhưng token hợp lệ
            console.log('Token valid but email not verified')
            setIsAuthenticated(true)
            setEmailVerified(false)

            //  Vẫn fetch user info để lấy emailVerified status
            try {
              await fetchUserInfo()
            } catch (fetchError) {
              // Nếu fetch user info cũng bị 403, set basic user data
              console.log(
                'Cannot fetch full user info due to email verification'
              )
            }

            setIsLoading(false)
            return
          }

          //  Nếu lỗi khác, thử refresh token
          throw validationError
        }

        const newToken = await refreshToken(currentToken)

        if (newToken) {
          setToken(newToken)
          setIsAuthenticated(true)
          await fetchUserInfo()
        } else {
          deleteCookie(TOKEN_COOKIE_NAME)
          setToken(null)
          setIsAuthenticated(false)
          setEmailVerified(false)
          dispatch(clearUser())
        }
      } catch (error: any) {
        console.error('Auth check error:', error)

        const errorCode = error.response?.data?.code
        if (
          error.response?.status === 403 &&
          (errorCode === 4001 ||
            error.response?.data?.message === 'error.email.not.verified')
        ) {
          // User đã login nhưng chưa verify, KHÔNG logout
          console.log('User authenticated but email not verified')
          setIsAuthenticated(true)
          setEmailVerified(false)
          setIsLoading(false)
          return
        }

        //  Lỗi thật sự, logout
        deleteCookie(TOKEN_COOKIE_NAME)
        setToken(null)
        setIsAuthenticated(false)
        setEmailVerified(false)
        dispatch(clearUser())
      } finally {
        setIsLoading(false)
        dispatch(setLoading(false))
      }
    }

    checkAuth()
  }, [dispatch])

  const fetchUserInfo = async () => {
    try {
      const token = getCookie(TOKEN_COOKIE_NAME)

      if (!token) return

      const response = await axios.get('/users/my-info')

      if (response.data.code === 1000) {
        const userData = response.data.result
        setUserData(userData)
        dispatch(setUser(userData))

        //  Set emailVerified from user info
        if (userData.emailVerified !== undefined) {
          setEmailVerified(userData.emailVerified)
        }
      } else {
        console.error('Failed to fetch user info:', response.data)
      }
    } catch (error: any) {
      console.error('Error fetching user info:', error)

      //  Nếu /my-info bị 403 do chưa verify, set emailVerified = false
      const errorCode = error.response?.data?.code
      if (
        error.response?.status === 403 &&
        (errorCode === 4001 ||
          error.response?.data?.message === 'error.email.not.verified')
      ) {
        console.log('Cannot fetch user info: Email not verified')
        setEmailVerified(false)
        // Không throw error, vì user vẫn authenticated
        return
      }

      // Lỗi khác thì throw
      throw error
    }
  }

  const login = async (
    username: string,
    password: string,
    rememberMe: boolean = false
  ) => {
    try {
      deleteCookie(TOKEN_COOKIE_NAME)

      const trimmedUsername = username.trim()
      const trimmedPassword = password.trim()

      const response = await axios.post('/auth/token', {
        username: trimmedUsername,
        password: trimmedPassword,
      })

      if (response.data.code === 1000 && response.data.result?.token) {
        const newToken = response.data.result.token

        // Store token and remember preference
        if (rememberMe) {
          setCookie(TOKEN_COOKIE_NAME, newToken, 7) // Persistent cookie
          setCookie(REMEMBER_ME_COOKIE_NAME, 'true', 7)
        } else {
          setCookie(TOKEN_COOKIE_NAME, newToken, 'session') // Session cookie
          setCookie(REMEMBER_ME_COOKIE_NAME, 'false', 'session')
        }

        setToken(newToken)
        setIsAuthenticated(true)
        await fetchUserInfo()

        return response.data
      }

      return response.data
    } catch (error: any) {
      console.error('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
      })

      const backendMessage = error.response?.data?.message

      if (error.response?.status === 401) {
        const errorMessage =
          backendMessage === 'error.unauthenticated'
            ? 'Invalid username or password. Please check your credentials and try again.'
            : backendMessage ||
              'Invalid username or password. Please check your credentials and try again.'
        throw new Error(errorMessage)
      } else if (error.response?.status === 400) {
        throw new Error(
          backendMessage ||
            'Bad request. Please ensure username and password are provided.'
        )
      } else if (error.code === 'ECONNABORTED') {
        throw new Error(
          'Request timeout. Please check your internet connection.'
        )
      } else {
        throw new Error(
          backendMessage || error.message || 'Login failed. Please try again.'
        )
      }
    }
  }

  const logout = async () => {
    setToken(null)
    setIsAuthenticated(false)
    setUserData(null)
    setEmailVerified(false) //  Reset emailVerified
    dispatch(clearUser())

    await authLogout()
  }

  const refreshUserToken = async () => {
    try {
      const currentToken = getCookie(TOKEN_COOKIE_NAME)

      if (!currentToken) return false

      const newToken = await refreshToken(currentToken)
      if (newToken) {
        setToken(newToken)
      }
      return !!newToken
    } catch (error) {
      console.error('Token refresh error:', error)
      return false
    }
  }

  const register = async (authData: RegisterFormData) => {
    try {
      const response = await axios.post('/users', authData)
      if (response.data.code === 1000) {
        return response.data
      } else {
        throw new Error(response.data.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    }
  }

  //  New function to resend verification email
  const resendVerificationEmail = async (): Promise<boolean> => {
    try {
      const response = await axios.post('/auth/verification/resend')
      if (response.data.code === 1000) {
        return true
      }
      return false
    } catch (error: any) {
      console.error('Resend verification email error:', error)
      //  Log error code để debug
      console.log('Resend error code:', error.response?.data?.code)
      console.log('Resend error message:', error.response?.data?.message)
      return false
    }
  }

  //  New function to update email verification status
  const updateEmailVerificationStatus = (verified: boolean) => {
    setEmailVerified(verified)
    if (userData) {
      const updatedUserData = { ...userData, emailVerified: verified }
      setUserData(updatedUserData)
      dispatch(setUser(updatedUserData))
    }
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        userData,
        token,
        emailVerified, //  Added
        login,
        logout,
        refreshUserToken,
        register,
        resendVerificationEmail, //  Added
        updateEmailVerificationStatus, //  Added
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
