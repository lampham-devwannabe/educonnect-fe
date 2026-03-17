import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { XCircle, Loader2, AlertTriangle, Home, ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getPaymentCancel } from '@/services/api/paymentApi'
import { toast } from '@/hooks/useToast'

const CancelPayment: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()

  const [isProcessing, setIsProcessing] = useState(true)
  const [orderCode, setOrderCode] = useState<string>('')
  const [cancellationError, setCancellationError] = useState<string>('')

  useEffect(() => {
    handleCancelPayment()
  }, [])

  const handleCancelPayment = async () => {
    try {
      // Extract orderCode từ URL
      const orderCodeParam = searchParams.get('orderCode')

      // Early return nếu thiếu orderCode
      if (!orderCodeParam) {
        setCancellationError(t('payment.missingOrderCode'))
        setIsProcessing(false)
        return
      }

      setOrderCode(orderCodeParam)

      // Gọi API cancel payment
      const result = await getPaymentCancel(orderCodeParam)

      if (!result) {
        setCancellationError(t('payment.cancellationFailed'))
        setIsProcessing(false)
        return
      }

      // Cancel thành công
      setIsProcessing(false)
      toast({
        title: t('payment.paymentCancelled'),
        description: t('payment.cancellationSuccess'),
      })
    } catch (error) {
      console.error('Error cancelling payment:', error)
      const errorMsg =
        error instanceof Error ? error.message : t('payment.unknownError')

      setCancellationError(errorMsg)
      setIsProcessing(false)

      toast({
        title: t('common.error'),
        description: t('payment.cancellationError'),
        variant: 'destructive',
      })
    }
  }

  const handleRetryPayment = () => {
    navigate('/profile?tab=booked-courses')
  }

  const handleNavigateToHome = () => {
    navigate('/')
  }

  // Render processing state
  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <Loader2 className="w-20 h-20 text-orange-500 animate-spin" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {t('payment.processingCancellation')}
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

  // Render error state - khi cancel fail
  if (cancellationError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-12 h-12 text-red-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {t('payment.cancellationError')}
          </h1>

          <p className="text-gray-600 mb-6">
            {t('payment.cancellationErrorDescription')}
          </p>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-red-800">{cancellationError}</p>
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
              onClick={handleRetryPayment}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <ArrowLeft className="inline-block mr-2 h-4 w-4" />
              {t('payment.backToBookings')}
            </button>

            <button
              onClick={handleNavigateToHome}
              className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              <Home className="inline-block mr-2 h-4 w-4" />
              {t('payment.returnHome')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Render success cancellation state
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-orange-400 rounded-full animate-pulse opacity-25" />
            <XCircle className="relative w-20 h-20 text-orange-500" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {t('payment.paymentCancelled')}
        </h1>

        <p className="text-gray-600 mb-8">
          {t('payment.cancelledDescription')}
        </p>

        <div className="bg-orange-50 rounded-xl p-6 mb-8 space-y-4 border border-orange-200">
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
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              {t('payment.cancelled')}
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

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-blue-800">
            {t('payment.noChargeMessage')}
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleRetryPayment}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <ArrowLeft className="inline-block mr-2 h-4 w-4" />
            {t('payment.backToBookings')}
          </button>

          <button
            onClick={handleNavigateToHome}
            className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-200 transition-colors font-medium"
          >
            <Home className="inline-block mr-2 h-4 w-4" />
            {t('payment.returnHome')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CancelPayment
