import { useEffect, useState } from 'react'
import { validateToken, refreshToken } from '../services/auth'
import { getCookie, TOKEN_COOKIE_NAME } from '../utils/cookies'

export const useTokenValidator = (intervalMinutes = 5) => {
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [isChecking, setIsChecking] = useState<boolean>(false)

  // Function to check and refresh token if needed
  const checkAndRefreshToken = async () => {
    try {
      setIsChecking(true)

      // Get current token from cookie
      const token = getCookie(TOKEN_COOKIE_NAME)

      if (!token) {
        setIsValid(false)
        return
      }

      // Check if token is valid
      const { isValid: tokenIsValid } = await validateToken(token)

      if (tokenIsValid) {
        setIsValid(true)
      } else {
        // If token is invalid, try to refresh it
        try {
          await refreshToken(token)
          setIsValid(true)
        } catch (error) {
          setIsValid(false)
          // Don't redirect here - let AuthProvider handle it
          console.warn(
            'Token validation failed, will be handled by AuthProvider'
          )
        }
      }
    } catch (error) {
      console.error('Token validation error:', error)
      setIsValid(false)
    } finally {
      setIsChecking(false)
    }
  }

  // Check token validity on mount and periodically
  useEffect(() => {
    // Delay initial check to allow AuthProvider to complete its auth flow first
    const initialCheckTimeout = setTimeout(() => {
      checkAndRefreshToken()
    }, 2000) // Wait 2 seconds before first check

    // Set up periodic check
    const interval = setInterval(
      () => {
        checkAndRefreshToken()
      },
      intervalMinutes * 60 * 1000
    )

    return () => {
      clearTimeout(initialCheckTimeout)
      clearInterval(interval)
    }
  }, [intervalMinutes])

  return { isValid, isChecking, checkAndRefreshToken }
}
