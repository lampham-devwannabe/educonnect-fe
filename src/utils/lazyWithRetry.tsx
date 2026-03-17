import React from 'react'

/**
 * Retry lazy loading with automatic page reload on chunk load failure
 * This handles the common "Failed to fetch dynamically imported module" error
 * that occurs when deploying new versions while users have the old app cached
 */

const MAX_RETRIES = 3
const RETRY_DELAY = 1000

export function lazyWithRetry<T extends React.ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    const pageHasAlreadyBeenForceRefreshed = JSON.parse(
      window.sessionStorage.getItem('page-has-been-force-refreshed') || 'false'
    )

    try {
      const component = await componentImport()
      window.sessionStorage.setItem('page-has-been-force-refreshed', 'false')
      return component
    } catch (error) {
      if (!pageHasAlreadyBeenForceRefreshed) {
        // First time seeing this error - try to reload the page
        window.sessionStorage.setItem('page-has-been-force-refreshed', 'true')
        console.log('Chunk load error detected, reloading page...')
        window.location.reload()
        // Return a never-resolving promise to prevent rendering
        return new Promise(() => {})
      }

      // If we've already tried reloading, throw the error
      console.error('Failed to load component after page refresh:', error)
      throw error
    }
  })
}

// Alternative: Retry with exponential backoff (without page reload)
export function lazyWithRetryBackoff<T extends React.ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retries = MAX_RETRIES
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: Error | undefined

    for (let i = 0; i < retries; i++) {
      try {
        return await componentImport()
      } catch (error) {
        lastError = error as Error
        console.warn(
          `Retry ${i + 1}/${retries} failed for lazy component:`,
          error
        )

        if (i < retries - 1) {
          // Wait before retrying (exponential backoff)
          await new Promise(resolve =>
            setTimeout(resolve, RETRY_DELAY * Math.pow(2, i))
          )
        }
      }
    }

    // All retries failed
    console.error('All retries failed for lazy component:', lastError)
    throw lastError
  })
}
