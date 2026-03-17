import axios from '@/services/axios'
import {
  getCookie,
  setCookie,
  deleteCookie,
  TOKEN_COOKIE_NAME,
  REMEMBER_ME_COOKIE_NAME,
} from '@/utils/cookies'

export const validateToken = async (token = getCookie(TOKEN_COOKIE_NAME)) => {
  try {
    if (!token) {
      return { isValid: false }
    }

    const response = await axios.post('/auth/introspect', { token })

    return {
      isValid: response.data.result?.valid === true,
      tokenData: response.data.result,
    }
  } catch (error) {
    console.error('Token validation error:', error)
    return { isValid: false }
  }
}

export const refreshToken = async (token = getCookie(TOKEN_COOKIE_NAME)) => {
  try {
    if (!token) {
      throw new Error('No token available')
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
    } else {
      throw new Error('Failed to refresh token')
    }
  } catch (error) {
    console.error('Token refresh error:', error)
    throw error
  }
}

export const logout = async () => {
  const token = getCookie(TOKEN_COOKIE_NAME)

  if (token) {
    try {
      await axios.post('/auth/logout', { token })
    } catch (error) {
      console.error('Logout API error:', error)
    }
  }

  deleteCookie(TOKEN_COOKIE_NAME)
  deleteCookie(REMEMBER_ME_COOKIE_NAME)

  window.location.href = '/'
}
