import React from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './button'
import { Badge } from './badge'
import { CreditCard, Loader2 } from 'lucide-react'
import type { StudentBookingListResponse } from '@/models/booking'
import { format } from 'date-fns'

interface BookedCourseCardProps {
  booking: StudentBookingListResponse
  onPayment: (bookingId: number) => void
  isProcessingPayment: boolean
}

export const BookedCourseCard: React.FC<BookedCourseCardProps> = ({
  booking,
  onPayment,
  isProcessingPayment,
}) => {
  const { t } = useTranslation()

  const handlePaymentClick = () => {
    onPayment(booking.id)
  }

  // Button is enabled only when approved, payment required, and not yet paid
  const isPaymentButtonEnabled =
    booking.bookingStatus === 'APPROVED' &&
    booking.isPaymentRequired &&
    !booking.hasPaid &&
    !isProcessingPayment

  const getStatusBadge = () => {
    const statusConfig = {
      PENDING: {
        label: t('bookedCourseCard.status.pending'),
        variant: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      },
      REJECTED: {
        label: t('bookedCourseCard.status.rejected'),
        variant: 'bg-red-50 text-red-700 border-red-200',
      },
      APPROVED: {
        label: t('bookedCourseCard.status.approved'),
        variant: 'bg-green-50 text-green-700 border-green-200',
      },
      PAID: {
        label: t('bookedCourseCard.status.paid'),
        variant: 'bg-blue-50 text-blue-700 border-blue-200',
      },
    }
    const config = statusConfig[booking.bookingStatus] || statusConfig.PENDING
    return <Badge className={`${config.variant} border`}>{config.label}</Badge>
  }

  const formatBookingDate = (date: string) => {
    return format(new Date(date), 'dd/MM/yyyy')
  }

  const formatVNCurrency = (amount: number) => {
    return amount.toLocaleString('vi-VN')
  }

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-200 p-5">
      {/* Header with Status Badge */}
      <div className="flex items-start justify-between mb-4">

        <h3
          className="text-lg font-semibold text-gray-900 line-clamp-2 min-h-[3.5rem]"
          title={booking.courseName}
        >
          {booking.courseName}
        </h3>

      </div>

      {/* Course Info */}
      <div className="space-y-3 mb-5">
        {/* Amount */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {t('bookedCourseCard.price')}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {booking.amount > 0
              ? `${formatVNCurrency(booking.amount)} ₫`
              : t('bookedCourseCard.free')}
          </span>
        </div>

        {/* Booking Date */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {t('bookedCourseCard.bookingDate')}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {formatBookingDate(booking.bookingDate)}
          </span>
        </div>

        {/* Members Count */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {t('bookedCourseCard.members')}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {t('bookedCourseCard.membersCount', {
              count: booking.currentMemberCount,
            })}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {t('bookedCourseCard.bookingStatus')}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {getStatusBadge()}
          </span>
        </div>
      </div>

      {/* Payment Button */}
      {booking.registrationType === 'REGULAR' && (
        <Button
          onClick={handlePaymentClick}
          disabled={!isPaymentButtonEnabled}
          variant="outline"
          className={`w-full ${booking.bookingStatus === 'REJECTED'
              ? 'bg-red-50 text-red-700 cursor-not-allowed'
              : booking.hasPaid
                ? 'bg-purple-100 text-black-900'
                : 'bg-orange-500 text-white'
            } `}
        >
          {isProcessingPayment ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('profilePage.processing')}
            </>
          ) : booking.bookingStatus === 'APPROVED' &&
            booking.isPaymentRequired &&
            !booking.hasPaid ? (
            <>
              <CreditCard className="mr-2 h-4 w-4" />
              {t('bookedCourseCard.pay')}
            </>
          ) : booking.bookingStatus === 'APPROVED' &&
            !booking.isPaymentRequired ? (
            t('bookedCourseCard.paid')
          ) : booking.bookingStatus === 'PAID' ? (
            t('bookedCourseCard.paid')
          ) : booking.bookingStatus === 'PENDING' ? (
            t('bookedCourseCard.waitingForApproval')
          ) : booking.bookingStatus === 'REJECTED' ? (
            t('bookedCourseCard.rejected')
          ) : null}
        </Button>
      )}

      {/* Trial Registration Free Button */}
      {booking.registrationType === 'TRIAL' && (
        <Button
          disabled={true}
          variant="outline"
          className="w-full bg-green-500 text-white cursor-not-allowed"
        >
          {t('bookedCourseCard.free')}
        </Button>
      )}
    </div>
  )
}
