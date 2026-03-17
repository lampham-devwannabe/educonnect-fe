// src/components/ErrorBoundary.tsx
import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('React Error Boundary caught an error:', error, errorInfo)

    // Check if this is a chunk loading error
    const chunkFailedMessage = /Loading chunk [\d]+ failed/
    const dynamicImportError = /Failed to fetch dynamically imported module/
    const isChunkLoadError =
      error?.message &&
      (chunkFailedMessage.test(error.message) ||
        dynamicImportError.test(error.message))

    if (isChunkLoadError) {
      // Check if we've already tried reloading
      const hasReloaded = sessionStorage.getItem('chunk-error-reloaded')

      if (!hasReloaded) {
        // Set flag and reload
        sessionStorage.setItem('chunk-error-reloaded', 'true')
        console.log('Chunk load error detected, reloading page...')
        window.location.reload()
      } else {
        // Already reloaded once, clear flag and show error
        sessionStorage.removeItem('chunk-error-reloaded')
      }
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-6 max-w-sm mx-auto bg-white rounded-xl shadow-md flex items-center space-x-4 mt-10">
            <div>
              <div className="text-xl font-medium text-red-500">
                Something went wrong
              </div>
              <p className="text-gray-500">{this.state.error?.message}</p>
              <button
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-700"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
            </div>
          </div>
        )
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
