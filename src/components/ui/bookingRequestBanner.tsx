import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Calendar, ChevronRight } from 'lucide-react'
import { Button } from './button'
import { tutorBookingMissing } from '@/services/api/tutorApi'
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'
import { roles } from '@/constants/const'

export const BookingRequestBanner = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const currentUser = useSelector((state: RootState) => state.user.currentUser)
  const [bookingCount, setBookingCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Only show for TUTOR role
    if (currentUser?.roleName !== roles.TUTOR) {
      setIsLoading(false)
      return
    }

    fetchBookingRequests()
  }, [currentUser])

  const fetchBookingRequests = async () => {
    try {
      setIsLoading(true)
      const data = await tutorBookingMissing()
      setBookingCount(data.length)
    } catch (error) {
      console.error('Error fetching booking requests:', error)
      setBookingCount(0)
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewRequests = () => {
    navigate('/dashboard/tutor/booking-requests')
  }

  // Don't render if:
  // - Not a tutor
  // - Still loading
  // - No booking requests
  if (
    currentUser?.roleName !== roles.TUTOR ||
    isLoading ||
    bookingCount === 0
  ) {
    return null
  }

  return (
    <div className="w-full bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-200 shadow-md">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Icon + Message */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Calendar className="h-5 w-5 text-orange-600" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">
                {t('bookingRequestBanner.title', { count: bookingCount })}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {t('bookingRequestBanner.description')}
              </p>
            </div>
          </div>

          {/* Right: Action Button */}
          <div className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleViewRequests}
              className="bg-white hover:bg-orange-50 border-orange-300 text-orange-700 font-medium"
            >
              {t('bookingRequestBanner.viewNow')}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
