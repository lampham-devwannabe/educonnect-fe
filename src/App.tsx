import { AuthProvider } from './providers/AuthProvider'
import AppRoutes from './AppRoutes'
import LanguageProvider from '@/providers/LanguageProvider'
import ErrorBoundary from '@/components/errorBoundary'
import { Toaster } from '@/components/ui/toaster.tsx'

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <Toaster />
      <ErrorBoundary>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ErrorBoundary>
    </LanguageProvider>
  )
}

export default App
