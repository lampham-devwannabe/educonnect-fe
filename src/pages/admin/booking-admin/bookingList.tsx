import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getBookingListforAdmin } from '@/services/api/bookingApi'
import type { BookingListResponse } from '@/models/booking'
import type { PaginatedResponse } from '@/models/paging'
import { toast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import { Calendar1Icon, Search, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID'

const PAGE_SIZE = 10

const BookingList = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { t } = useTranslation()

  const [bookings, setBookings] =
    useState<PaginatedResponse<BookingListResponse> | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get('search') ?? ''
  )
  const [activeStatus, setActiveStatus] = useState<BookingStatus>(() => {
    const statusParam = searchParams.get('status')
    if (!statusParam) return 'PENDING'

    const validStatuses: BookingStatus[] = [
      'PENDING',
      'APPROVED',
      'REJECTED',
      'PAID',
    ]
    return validStatuses.includes(statusParam as BookingStatus)
      ? (statusParam as BookingStatus)
      : 'PENDING'
  })
  const [currentPage, setCurrentPage] = useState(() => {
    const pageParam = searchParams.get('page')
    if (!pageParam) return 0

    const pageNumber = Number(pageParam)
    return Number.isNaN(pageNumber) || pageNumber < 0 ? 0 : pageNumber
  })

  useEffect(() => {
    const fetchBookings = async () => {
      setIsLoading(true)
      try {
        const result = await getBookingListforAdmin(
          activeStatus,
          searchTerm || undefined,
          currentPage,
          PAGE_SIZE
        )

        if (!result) {
          toast({
            title: t('common.error'),
            description: t('admin.booking.cannotLoadList'),
            variant: 'destructive',
          })
          setBookings(null)
          return
        }

        setBookings(result)
      } catch (error) {
        console.error('Error fetching bookings:', error)
        toast({
          title: t('common.error'),
          description: t('admin.booking.errorLoadingList'),
          variant: 'destructive',
        })
        setBookings(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBookings()
  }, [activeStatus, searchTerm, currentPage])

  const handleStatusChange = (status: BookingStatus) => {
    setActiveStatus(status)
    setCurrentPage(0)
    setSearchParams({
      status,
      page: '0',
      ...(searchTerm && { search: searchTerm }),
    })
  }

  const handleSearch = (value: string) => {
    const trimmedValue = value.trim()
    setSearchTerm(trimmedValue)
    setCurrentPage(0)
    setSearchParams({
      status: activeStatus,
      page: '0',
      ...(trimmedValue && { search: trimmedValue }),
    })
  }

  const handlePageChange = (page: number) => {
    if (page < 0) return

    setCurrentPage(page)
    setSearchParams({
      status: activeStatus,
      page: page.toString(),
      ...(searchTerm && { search: searchTerm }),
    })
  }

  const handleViewDetail = (bookingId: number) => {
    if (!bookingId || bookingId <= 0) {
      toast({
        title: t('common.error'),
        description: t('admin.booking.invalidBookingId'),
        variant: 'destructive',
      })
      return
    }
    navigate(`/dashboard/admin/bookings/${bookingId}`)
  }

  const getRegistrationTypeLabel = (
    type: 'REGULAR' | 'TRIAL' | null | undefined
  ): string => {
    if (!type) return 'N/A'
    return type === 'TRIAL'
      ? t('admin.booking.trialType')
      : t('admin.booking.regularType')
  }

  const formatCurrency = (amount: number | null | undefined): string => {
    if (!amount && amount !== 0) return '0 ₫'
    return `${amount.toLocaleString('vi-VN')} ₫`
  }

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A'

    try {
      const date = new Date(dateString)
      if (Number.isNaN(date.getTime())) return 'N/A'
      return date.toLocaleDateString('vi-VN')
    } catch {
      return 'N/A'
    }
  }

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = []
    const maxVisible = 5
    const totalPages = bookings?.totalPages || 0

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i)
    }

    pages.push(0)

    if (currentPage > 2) {
      pages.push('ellipsis')
    }

    const start = Math.max(1, currentPage - 1)
    const end = Math.min(totalPages - 2, currentPage + 1)

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    if (currentPage < totalPages - 3) {
      pages.push('ellipsis')
    }

    if (totalPages > 1) {
      pages.push(totalPages - 1)
    }

    return pages
  }

  const renderMobileCard = (booking: BookingListResponse) => {
    if (!booking) return null

    return (
      <div
        key={booking.id}
        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-200"
      >
        {/* Header Section */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-medium text-gray-500">ID</span>
              <span className="text-sm font-bold text-gray-900">
                #{booking.id ?? 'N/A'}
              </span>
            </div>
            <h3 className="text-base font-semibold text-gray-900 line-clamp-2">
              {booking.courseName ?? t('admin.booking.noName')}
            </h3>
          </div>
          <Badge
            variant={
              booking.bookingStatus === 'PENDING'
                ? 'yellow'
                : booking.bookingStatus === 'APPROVED'
                  ? 'green'
                  : 'blue'
            }
            className="shrink-0"
          >
            {booking.bookingStatus === 'PENDING'
              ? t('admin.booking.statusOptions.pending')
              : booking.bookingStatus === 'APPROVED'
                ? t('admin.booking.statusOptions.approved')
                : (booking.bookingStatus ?? 'N/A')}
          </Badge>
        </div>

        {/* Details Section */}
        <div className="space-y-3">
          {/* Registration Type */}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">
              {t('admin.booking.type')}
            </span>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {getRegistrationTypeLabel(booking.registrationType)}
              </Badge>
            </div>
          </div>

          {/* Members */}
          <div className="flex items-start justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">
              {t('admin.booking.members')}
            </span>
            <div className="text-right">
              <div className="flex items-center justify-end gap-2 mb-1">
                <span className="text-sm font-medium text-gray-900">
                  {booking.memberCount ?? 0} {t('admin.booking.people')}
                </span>
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="flex items-start justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">
              {t('admin.booking.totalAmount')}
            </span>
            <div className="text-right">
              <div className="text-base font-bold text-gray-900">
                {formatCurrency(booking.totalAmount)}
              </div>
            </div>
          </div>

          {/* Created Date */}
          <div className="flex items-start justify-between py-2">
            <span className="text-sm text-gray-600">
              {t('admin.booking.createdDate')}
            </span>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                {formatDate(booking.createdAt)}
              </div>
            </div>
          </div>

          {/* Schedule - If exists */}
          {booking.scheduleDescription && (
            <div className="pt-3 border-t border-gray-200 mt-3">
              <div className="flex items-start gap-2">
                <Calendar1Icon className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                    {t('admin.booking.schedule')}
                  </span>
                  <p className="mt-1.5 text-sm text-gray-800 leading-relaxed">
                    {booking.scheduleDescription}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <Button
          onClick={() => handleViewDetail(booking.id)}
          className="mt-5 w-full h-10 font-medium"
          size="default"
        >
          {t('admin.common.viewDetails')}
        </Button>
      </div>
    )
  }

  const hasBookings = bookings?.content && bookings.content.length > 0

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar1Icon className="h-8 w-8 text-orange-600" />
            {t('admin.booking.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.booking.subtitle')}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1 w-full md:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t('admin.booking.searchPlaceholder')}
                  value={searchTerm}
                  onChange={e => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Tabs
              value={activeStatus}
              onValueChange={value =>
                handleStatusChange(value as BookingStatus)
              }
            >
              <TabsList>
                <TabsTrigger value="PENDING">
                  {t('admin.booking.statusOptions.pending')}
                </TabsTrigger>
                <TabsTrigger value="APPROVED">
                  {t('admin.booking.statusOptions.approved')}
                </TabsTrigger>
                <TabsTrigger value="REJECTED">
                  {t('admin.booking.statusOptions.rejected')}
                </TabsTrigger>
                <TabsTrigger value="PAID">
                  {t('admin.booking.statusOptions.paid')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
            </div>
          ) : !hasBookings ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar1Icon className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {t('admin.booking.noBookingsFound')}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('admin.booking.getStarted')}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table - Hidden on mobile */}
              <div className="hidden lg:block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          ID
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.booking.course')}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.booking.type')}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.booking.members')}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.booking.totalAmount')}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.booking.status')}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.booking.createdDate')}
                        </th>
                        <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-600">
                          {t('admin.common.actions')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {bookings.content.map(booking => {
                        if (!booking) return null

                        return (
                          <tr
                            key={booking.id}
                            className="hover:bg-gray-50 transition-colors duration-150"
                          >
                            <td className="whitespace-nowrap px-6 py-5 text-sm font-bold text-gray-900">
                              #{booking.id ?? 'N/A'}
                            </td>
                            <td className="px-6 py-5 text-sm max-w-[200px]">
                              <div
                                className="font-semibold text-gray-900 max-w-xs truncate"
                                title={
                                  booking.courseName ??
                                  t('admin.booking.noName')
                                }
                              >
                                {booking.courseName ??
                                  t('admin.booking.noName')}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-5 text-sm">
                              <Badge variant="indigo" className="font-medium">
                                {getRegistrationTypeLabel(
                                  booking.registrationType
                                )}
                              </Badge>
                            </td>
                            <td className="whitespace-nowrap px-6 py-5 text-sm">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">
                                  {booking.memberCount ?? 0}{' '}
                                  {t('admin.booking.people')}
                                </span>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-5 text-sm">
                              <div className="font-bold text-gray-900 text-base">
                                {formatCurrency(booking.totalAmount)}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-5 text-sm">
                              <Badge
                                variant={
                                  booking.bookingStatus === 'PENDING'
                                    ? 'yellow'
                                    : booking.bookingStatus === 'APPROVED'
                                      ? 'green'
                                      : booking.bookingStatus === 'REJECTED'
                                        ? 'destructive'
                                        : 'blue'
                                }
                                className="font-medium px-3 py-1"
                              >
                                {booking.bookingStatus === 'PENDING'
                                  ? t('admin.booking.statusOptions.pending')
                                  : booking.bookingStatus === 'APPROVED'
                                    ? t('admin.booking.statusOptions.approved')
                                    : booking.bookingStatus === 'REJECTED'
                                      ? t(
                                          'admin.booking.statusOptions.rejected'
                                        )
                                      : booking.bookingStatus === 'PAID'
                                        ? t('admin.booking.statusOptions.paid')
                                        : (booking.bookingStatus ?? 'N/A')}
                              </Badge>
                            </td>
                            <td className="whitespace-nowrap px-6 py-5 text-sm">
                              <div className="font-medium text-gray-900">
                                {formatDate(booking.createdAt)}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-5 text-center text-sm">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewDetail(booking.id)}
                                className="font-medium hover:bg-orange-50 hover:text-orange-600 transition-colors"
                              >
                                {t('admin.common.viewDetails')}
                              </Button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Cards - Hidden on desktop */}
              <div className="lg:hidden space-y-4">
                {bookings.content.map(booking => renderMobileCard(booking))}
              </div>

              {bookings.totalPages && bookings.totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {t('admin.common.pageSize')}:
                    </span>
                    <select
                      value={PAGE_SIZE.toString()}
                      className="w-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </select>
                  </div>

                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => handlePageChange(currentPage - 1)}
                          className={
                            currentPage === 0
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>

                      {getPageNumbers().map((page, index) => (
                        <PaginationItem key={index}>
                          {page === 'ellipsis' ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              onClick={() => handlePageChange(page as number)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page + 1}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => handlePageChange(currentPage + 1)}
                          className={
                            currentPage >= bookings.totalPages - 1
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  <div className="text-sm text-muted-foreground">
                    {t('admin.common.showing')}{' '}
                    <strong>{currentPage * PAGE_SIZE + 1}</strong>{' '}
                    {t('admin.common.to')}{' '}
                    <strong>
                      {Math.min(
                        (currentPage + 1) * PAGE_SIZE,
                        bookings.totalElements
                      )}
                    </strong>{' '}
                    {t('admin.common.of')}{' '}
                    <strong>{bookings.totalElements}</strong>{' '}
                    {t('admin.booking.bookings')}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default BookingList
