import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import axios from '@/services/axios'
import { useAuth } from '@/providers/AuthProvider'
import { Button } from '@/components/ui/button'

const VerifyEmail = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const { updateEmailVerificationStatus, isAuthenticated } = useAuth()

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  )
  const [errorMessage, setErrorMessage] = useState<string>('')

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token')

      if (!token) {
        setStatus('error')
        setErrorMessage(t('auth.emailVerification.missingToken'))
        return
      }

      try {
        const response = await axios.post(
          '/auth/verification',
          { token },
          {
            headers: {
              'x-public-route': 'true',
            },
          }
        )

        if (response.data.code === 1000) {
          setStatus('success')

          // ✅ Update auth context nếu user đang login
          if (isAuthenticated) {
            updateEmailVerificationStatus(true)
          }

          // Redirect to dashboard after 3 seconds
          setTimeout(() => {
            // ✅ Redirect dựa vào authentication status
            navigate(isAuthenticated ? '/profile' : '/login')
          }, 3000)
        } else {
          setStatus('error')
          setErrorMessage(
            response.data.message ||
              t('auth.emailVerification.verificationFailed')
          )
        }
      } catch (error: any) {
        console.error('Email verification error:', error)
        setStatus('error')
        setErrorMessage(
          error.response?.data?.message ||
            t('auth.emailVerification.verificationError')
        )
      }
    }

    verifyEmail()
  }, [searchParams])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center">
          <Loader2 className="h-16 w-16 animate-spin text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {t('auth.emailVerification.verifying')}
          </h2>
          <p className="text-gray-600">
            {t('auth.emailVerification.pleaseWait')}
          </p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-25" />
              <CheckCircle className="relative h-20 w-20 text-green-500" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {t('auth.emailVerification.successTitle')}
          </h1>

          <p className="text-gray-600 mb-8">
            {t('auth.emailVerification.successDescription')}
          </p>

          <Button
            onClick={() => navigate('/profile')}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {t('auth.emailVerification.goToDashboard')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
            <XCircle className="h-12 w-12 text-red-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {t('auth.emailVerification.errorTitle')}
        </h1>

        <p className="text-gray-600 mb-4">
          {t('auth.emailVerification.errorDescription')}
        </p>

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        <div className="space-y-3">
          <Button onClick={() => navigate('/login')} className="w-full">
            {t('auth.emailVerification.backToLogin')}
          </Button>

          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="w-full"
          >
            {t('auth.emailVerification.backToHome')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail
