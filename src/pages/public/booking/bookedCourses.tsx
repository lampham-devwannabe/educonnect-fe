import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from '@/hooks/useToast'
import { getBookingList } from '@/services/api/studentApi'
import { createPayment } from '@/services/api/paymentApi'
import type { StudentBookingListResponse } from '@/models/booking'
import type { PaginatedResponse } from '@/models/pagination'
import { Loader2, Filter, ChevronDown, ChevronUp } from 'lucide-react'
import { BookedCourseCard } from '@/components/ui/bookedCourseCard'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import GlobalPagination from '@/components/GlobalPagination'
import BookingFilter, { type BookingFilterState } from './bookingFilter'
import { X } from 'lucide-react'

const ALL_FILTER_VALUE = 'ALL' as const

export const BookedCourses = () => {
  const { t } = useTranslation()

  const [bookings, setBookings] =
    useState<PaginatedResponse<StudentBookingListResponse> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [processingPayment, setProcessingPayment] = useState<number | null>(
    null
  )
  const [showMobileFilter, setShowMobileFilter] = useState(false)

  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize] = useState(12)

  const [amount, setAmount] = useState<string>('')
  const [groupType, setGroupType] = useState<
    'INDIVIDUAL' | 'GROUP' | typeof ALL_FILTER_VALUE
  >(ALL_FILTER_VALUE)
  const [bookingStatus, setBookingStatus] = useState<
    'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | typeof ALL_FILTER_VALUE
  >(ALL_FILTER_VALUE)
  const [courseType, setCourseType] = useState<
    'ONLINE' | 'SELF_PACED' | typeof ALL_FILTER_VALUE
  >(ALL_FILTER_VALUE)

  const fetchBookings = useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await getBookingList(
        currentPage,
        pageSize,
        amount ? parseFloat(amount) : undefined,
        groupType === ALL_FILTER_VALUE ? undefined : groupType,
        bookingStatus === ALL_FILTER_VALUE ? undefined : bookingStatus,
        courseType === ALL_FILTER_VALUE ? undefined : courseType
      )
      setBookings(data)
    } catch (error) {
      console.error('Error fetching bookings:', error)
      toast({
        title: t('error'),
        description: t('profilePage.failedToLoadBookings'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, pageSize, amount, groupType, bookingStatus, courseType, t])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const handlePayment = async (bookingId: number) => {
    if (!bookingId) {
      return
    }

    try {
      setProcessingPayment(bookingId)
      const paymentResult = await createPayment(bookingId)

      if (paymentResult?.checkoutUrl) {
        window.location.href = paymentResult.checkoutUrl
      } else {
        toast({
          title: t('error'),
          description: t('profilePage.failedToCreatePayment'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Error creating payment:', error)
      toast({
        title: t('error'),
        description: t('profilePage.paymentError'),
        variant: 'destructive',
      })
    } finally {
      setProcessingPayment(null)
    }
  }

  const handleSearch = (newFilters: BookingFilterState) => {
    setAmount(newFilters.amount)
    setGroupType(newFilters.groupType)
    setBookingStatus(newFilters.bookingStatus)
    setCourseType(newFilters.courseType)
    setCurrentPage(0)
    setShowMobileFilter(false) // Close mobile filter
  }

  const handleClearFilters = () => {
    setAmount('')
    setGroupType(ALL_FILTER_VALUE)
    setBookingStatus(ALL_FILTER_VALUE)
    setCourseType(ALL_FILTER_VALUE)
    setCurrentPage(0)
  }

  const hasActiveFilters =
    amount ||
    groupType !== ALL_FILTER_VALUE ||
    bookingStatus !== ALL_FILTER_VALUE ||
    courseType !== ALL_FILTER_VALUE

  // Create filter state object
  const filterState: BookingFilterState = {
    amount,
    groupType,
    bookingStatus,
    courseType,
  }

  return (
    <div>
      {/* Main Content */}
      <div className="px-4 py-8">
        {/* Page Title */}
        <h1 className="text-3xl font-bold mb-6 text-gray-900">
          {t('profilePage.bookedCourses')}
        </h1>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <Button
            variant="outline"
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            className="w-full justify-between h-12"
          >
            <span className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              {t('bookedCourses.filters')}{' '}
              {hasActiveFilters &&
                `(${
                  [
                    amount,
                    groupType !== ALL_FILTER_VALUE && groupType,
                    bookingStatus !== ALL_FILTER_VALUE && bookingStatus,
                    courseType !== ALL_FILTER_VALUE && courseType,
                  ].filter(Boolean).length
                })`}
            </span>
            {showMobileFilter ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          {showMobileFilter && (
            <Card>
              <CardContent className="p-6">
                <BookingFilter
                  filters={filterState}
                  onSearch={handleSearch}
                  onResetFilters={handleClearFilters}
                  bookings={bookings}
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Desktop Layout */}
        <div className="flex gap-6">
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <Card className="sticky top-4 h-fit">
              <CardContent className="p-6">
                <BookingFilter
                  filters={filterState}
                  onSearch={handleSearch}
                  onResetFilters={handleClearFilters}
                  bookings={bookings}
                />
              </CardContent>
            </Card>
          </aside>

          {/* Right Content */}
          <main className="flex-1 min-w-0">
            {/* Loading State */}
            {isLoading ? (
              <div className="flex items-center justify-center h-[400px]">
                <div className="text-center space-y-4">
                  <Loader2 className="h-12 w-12 animate-spin text-[--primary] mx-auto" />
                  <p className="text-gray-600">{t('common.loading')}</p>
                </div>
              </div>
            ) : !bookings || bookings.content.length === 0 ? (
              <Card className="border-2 border-dashed border-gray-300">
                <CardContent className="py-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <div className="text-4xl">
                      {hasActiveFilters ? '🔍' : '📚'}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {hasActiveFilters
                      ? t('profilePage.noBookingsMatchFilter')
                      : t('profilePage.noBookingsFound')}
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {hasActiveFilters
                      ? 'Thử điều chỉnh bộ lọc để tìm thấy booking phù hợp'
                      : t('profilePage.startBookingCourses')}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      onClick={handleClearFilters}
                      size="lg"
                      className="bg-[--primary] hover:bg-[#6750db]"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t('bookedCourses.clearAllFilters')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Bookings Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {bookings.content.map(booking => (
                    <BookedCourseCard
                      key={booking.id}
                      booking={booking}
                      onPayment={handlePayment}
                      isProcessingPayment={processingPayment === booking.id}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {bookings.totalPages > 1 && (
                  <div className="mt-8">
                    <GlobalPagination
                      currentPage={currentPage + 1}
                      totalPages={bookings.totalPages}
                      totalItems={bookings.totalElements}
                      currentPageDataLength={bookings.content.length}
                      onPageChange={page => setCurrentPage(page - 1)}
                      pageSize={pageSize}
                    />
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
