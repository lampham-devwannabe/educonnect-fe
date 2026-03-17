import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Mail, Clock } from 'lucide-react'
import { useAuth } from '@/providers/AuthProvider'
import { Button } from './button'
import { toast } from '@/hooks/useToast'

export const EmailVerificationBanner = () => {
  const { t } = useTranslation()
  const { emailVerified, resendVerificationEmail } = useAuth()
  const [isResending, setIsResending] = useState(false)
  const [cooldownTime, setCooldownTime] = useState(0)

  // Load cooldown from localStorage on mount
  useEffect(() => {
    const storedCooldown = localStorage.getItem('emailVerificationCooldown')
    if (!storedCooldown) return

    const cooldownEnd = parseInt(storedCooldown, 10)
    const now = Date.now()

    if (cooldownEnd > now) {
      setCooldownTime(Math.ceil((cooldownEnd - now) / 1000))
    } else {
      localStorage.removeItem('emailVerificationCooldown')
    }
  }, [])

  // Countdown timer
  useEffect(() => {
    if (cooldownTime <= 0) return

    const timer = setInterval(() => {
      setCooldownTime(prev => {
        if (prev <= 1) {
          localStorage.removeItem('emailVerificationCooldown')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [cooldownTime])

  const handleResend = async () => {
    // Early return nếu đang trong cooldown hoặc đang resend
    if (cooldownTime > 0 || isResending) return

    try {
      setIsResending(true)
      const success = await resendVerificationEmail()

      if (success) {
        toast({
          title: t('auth.emailVerification.resendSuccess'),
          description: t('auth.emailVerification.checkInbox'),
        })

        // Set 5-minute cooldown (300 seconds)
        const cooldownEnd = Date.now() + 300000
        localStorage.setItem(
          'emailVerificationCooldown',
          cooldownEnd.toString()
        )
        setCooldownTime(300)
      } else {
        toast({
          title: t('common.error'),
          description: t('auth.emailVerification.resendFailed'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error resending verification email:', error)
      toast({
        title: t('common.error'),
        description: t('auth.emailVerification.resendError'),
        variant: 'destructive',
      })
    } finally {
      setIsResending(false)
    }
  }

  // ✅ CHỈ check emailVerified - không cho phép dismiss
  if (emailVerified) return null

  const formatCooldownTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="sticky top-0 z-50 w-full bg-gradient-to-r from-orange-50 to-yellow-50 border-b border-orange-200 shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Icon + Message */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-orange-600" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">
                {t('auth.emailVerification.title')}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {t('auth.emailVerification.description')}
              </p>
            </div>
          </div>

          {/* Right: Resend Button Only */}
          <div className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResend}
              disabled={isResending || cooldownTime > 0}
              className="bg-white hover:bg-orange-50 border-orange-300 text-orange-700 font-medium"
            >
              {isResending ? (
                <>
                  <Mail className="h-4 w-4 mr-2 animate-pulse" />
                  {t('auth.emailVerification.sending')}
                </>
              ) : cooldownTime > 0 ? (
                <>
                  <Clock className="h-4 w-4 mr-2" />
                  {formatCooldownTime(cooldownTime)}
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  {t('auth.emailVerification.resendButton')}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
