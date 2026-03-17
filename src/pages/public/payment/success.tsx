import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, Loader2, AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { verifyPayment } from '@/services/api/paymentApi'
import { toast } from '@/hooks/useToast'

const SuccessPayment = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()

  const [isVerifying, setIsVerifying] = useState(true)
  const [orderCode, setOrderCode] = useState<string>('')
  const [verificationError, setVerificationError] = useState<string>('')

  useEffect(() => {
    handleVerifyPayment()
  }, [])

  const handleVerifyPayment = async () => {
    try {
      // Extract params từ URL
      const code = searchParams.get('code')
      const id = searchParams.get('id')
      const cancel = searchParams.get('cancel')
      const status = searchParams.get('status')
      const orderCodeParam = searchParams.get('orderCode')

      // Early return nếu thiếu orderCode
      if (!orderCodeParam) {
        setVerificationError(t('payment.missingOrderCode'))
        setIsVerifying(false)
        return
      }

      setOrderCode(orderCodeParam)

      // Early return nếu payment bị cancelled
      if (cancel === 'true' || status === 'CANCELLED') {
        toast({
          title: t('payment.paymentCancelled'),
          description: t('payment.cancelledDescription'),
          variant: 'destructive',
        })
        // Redirect về trang booking sau 2s
        setTimeout(() => navigate('/profile?tab=booked-courses'), 2000)
        return
      }

      // Gọi API verify payment
      const result = await verifyPayment(
        code ?? undefined,
        id ?? undefined,
        cancel ?? undefined,
        status ?? undefined,
        orderCodeParam
      )

      if (!result) {
        setVerificationError(t('payment.verificationFailed'))
        setIsVerifying(false)
        return
      }

      // Verify thành công
      setIsVerifying(false)
      toast({
        title: t('payment.success'),
        description: t('payment.paymentVerified'),
      })
    } catch (error) {
      console.error('Error verifying payment:', error)
      const errorMsg =
        error instanceof Error ? error.message : t('payment.unknownError')

      setVerificationError(errorMsg)
      setIsVerifying(false)

      toast({
        title: t('common.error'),
        description: t('payment.verificationError'),
        variant: 'destructive',
      })
    }
  }

  const handleNavigateToDashboard = () => {
    navigate('/profile?tab=booked-courses')
  }

  const handleNavigateToHome = () => {
    navigate('/')
  }

  const handleContactSupport = () => {
    // TODO: Implement contact support logic
    navigate('/support')
  }

  // Render loading state
  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <Loader2 className="w-20 h-20 text-blue-500 animate-spin" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {t('payment.verifying')}
          </h1>
          <p className="text-gray-600">{t('payment.pleaseWait')}</p>
          {orderCode && (
            <p className="mt-4 text-sm text-gray-500">
              {t('payment.orderNumber')}: #{orderCode}
            </p>
          )}
        </div>
      </div>
    )
  }

  // Render error state - khi verify fail
  if (verificationError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-12 h-12 text-red-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {t('payment.verificationError')}
          </h1>

          <p className="text-gray-600 mb-6">
            {t('payment.verificationErrorDescription')}
          </p>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-red-800">{verificationError}</p>
          </div>

          {orderCode && (
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-600">
                {t('payment.orderNumber')}:{' '}
                <span className="font-semibold text-gray-900 font-mono">
                  #{orderCode}
                </span>
              </p>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleContactSupport}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              {t('payment.contactSupport')}
            </button>

            <button
              onClick={handleNavigateToHome}
              className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              {t('payment.returnHome')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Render success state - chỉ hiển thị khi verify thành công
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-25" />
            <CheckCircle className="relative w-20 h-20 text-green-500" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {t('payment.paymentSuccess')}
        </h1>

        <p className="text-gray-600 mb-8">{t('payment.thankYou')}</p>

        <div className="bg-gray-50 rounded-xl p-6 mb-8 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {t('payment.orderNumber')}:
            </span>
            <span className="font-semibold text-gray-900 font-mono">
              #{orderCode}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {t('payment.status')}:
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              {t('payment.paid')}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t('payment.time')}:</span>
            <span className="font-medium text-gray-900 text-sm">
              {new Date().toLocaleString('vi-VN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleNavigateToDashboard}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            {t('payment.viewMyCourses')}
          </button>

          <button
            onClick={handleNavigateToHome}
            className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-200 transition-colors font-medium"
          >
            {t('payment.returnHome')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default SuccessPayment
