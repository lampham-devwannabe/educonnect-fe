import React from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Home, ArrowLeft, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Unauthorized: React.FC = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Animated 403 */}
        <div className="relative">
          <h1 className="text-[150px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 leading-none select-none animate-pulse">
            403
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-red-500/10 rounded-full blur-3xl animate-pulse"></div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2 mb-4">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">Access Denied</h2>
          <p className="text-gray-600 max-w-sm mx-auto">
            You don't have permission to access this page. Please contact your
            administrator if you believe this is a mistake.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>

          <Button
            onClick={() => navigate('/')}
            size="lg"
            className="gap-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Button>
        </div>

        {/* Help Links */}
        <div className="pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-3">Need help?</p>
          <div className="flex justify-center gap-4 text-sm">
            <Link to="/login" className="text-blue-600 hover:underline">
              Login
            </Link>
            <span className="text-gray-300">|</span>
            <Link to="/contact" className="text-blue-600 hover:underline">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Unauthorized
