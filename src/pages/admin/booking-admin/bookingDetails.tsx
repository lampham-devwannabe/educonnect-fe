import { useState, useEffect, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  getBookingDetails,
  approveBooking,
  rejectBooking,
} from '@/services/api/bookingApi'
import type { BookingDetails } from '@/models/booking'
import { toast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Calendar,
  CreditCard,
  Users,
  BookOpen,
  Clock,
  Info,
  ArrowLeft,
  Check,
  Coins,
  X,
} from 'lucide-react'

const BookingDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(true)
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)

  // Validate và convert ID an toàn
  const bookingId = useMemo(() => {
    if (!id) return null
    const numId = Number(id)
    return Number.isNaN(numId) || numId <= 0 ? null : numId
  }, [id])

  useEffect(() => {
    if (!bookingId) {
      toast({
        title: t('common.error'),
        description: t('admin.booking.details.errors.invalidId'),
        variant: 'destructive',
      })
      navigate('/dashboard/admin/bookings')
      return
    }

    const fetchBookingDetails = async () => {
      setIsLoading(true)
      try {
        const result = await getBookingDetails(bookingId)

        if (!result) {
          toast({
            title: t('common.error'),
            description: t('admin.booking.details.errors.cannotLoad'),
            variant: 'destructive',
          })
          navigate('/dashboard/admin/bookings')
          return
        }

        setBookingDetails(result)
      } catch (error: any) {
        console.error('Error fetching booking details:', error)
        toast({
          title: t('common.error'),
          description:
            error?.response?.data?.message ||
            t('admin.booking.details.errors.loadError'),
          variant: 'destructive',
        })
        navigate('/dashboard/admin/bookings')
      } finally {
        setIsLoading(false)
      }
    }

    fetchBookingDetails()
  }, [bookingId, navigate, t])

  const handleApproveBooking = useCallback(async () => {
    if (!bookingId || !bookingDetails || isApproving) return

    setIsApproving(true)
    try {
      const success = await approveBooking(bookingId)

      if (!success) {
        toast({
          title: t('common.error'),
          description: t('admin.booking.details.errors.approveFailed'),
          variant: 'destructive',
        })
        return
      }

      toast({
        title: t('common.success'),
        description: t('admin.booking.details.success.approved'),
      })

      // Refresh data để đồng bộ state
      const updatedDetails = await getBookingDetails(bookingId)
      if (updatedDetails) {
        setBookingDetails(updatedDetails)
      }
    } catch (error: any) {
      console.error('Error approving booking:', error)
      toast({
        title: t('common.error'),
        description:
          error?.response?.data?.message ||
          t('admin.booking.details.errors.approveError'),
        variant: 'destructive',
      })

      // Refresh để đảm bảo state chính xác
      try {
        const refreshedDetails = await getBookingDetails(bookingId)
        if (refreshedDetails) {
          setBookingDetails(refreshedDetails)
        }
      } catch (refreshError: any) {
        console.error('Error refreshing booking:', refreshError)
      }
    } finally {
      setIsApproving(false)
    }
  }, [bookingId, bookingDetails, isApproving, t])

  const handleRejectBooking = useCallback(async () => {
    if (!bookingId || !bookingDetails || isRejecting) return

    setIsRejecting(true)
    try {
      const success = await rejectBooking(bookingId)

      if (!success) {
        toast({
          title: t('common.error'),
          description: t('admin.booking.details.errors.rejectFailed'),
          variant: 'destructive',
        })
        return
      }

      toast({
        title: t('common.success'),
        description: t('admin.booking.details.success.rejected'),
      })

      setIsRejectDialogOpen(false)

      // Refresh data để đồng bộ state
      const updatedDetails = await getBookingDetails(bookingId)
      if (updatedDetails) {
        setBookingDetails(updatedDetails)
      }
    } catch (error: any) {
      console.error('Error rejecting booking:', error)
      toast({
        title: t('common.error'),
        description:
          error?.response?.data?.message ||
          t('admin.booking.details.errors.rejectError'),
        variant: 'destructive',
      })

      // Refresh để đảm bảo state chính xác
      try {
        const refreshedDetails = await getBookingDetails(bookingId)
        if (refreshedDetails) {
          setBookingDetails(refreshedDetails)
        }
      } catch (refreshError: any) {
        console.error('Error refreshing booking:', refreshError)
      }
    } finally {
      setIsRejecting(false)
    }
  }, [bookingId, bookingDetails, isRejecting, t])

  const handleNavigateBack = useCallback(() => {
    navigate('/dashboard/admin/bookings')
  }, [navigate])

  // Memoize helper functions để tránh re-create
  const getStatusBadgeClass = useCallback(
    (
      status: string | null | undefined
    ):
      | 'default'
      | 'orange'
      | 'green'
      | 'red'
      | 'blue'
      | 'indigo'
      | 'cyan'
      | 'gray' => {
      if (!status) return 'default'

      switch (status) {
        case 'WAITING':
        case 'PENDING':
          return 'orange'
        case 'APPROVED':
          return 'green'
        case 'REJECTED':
        case 'CANCELLED':
          return 'red'
        case 'PAID':
          return 'blue'
        case 'PLANNED':
          return 'indigo'
        case 'ONGOING':
          return 'cyan'
        case 'INACTIVE':
          return 'gray'
        default:
          return 'default'
      }
    },
    []
  )

  const getTransactionStatusBadgeClass = useCallback(
    (
      status: string | null | undefined
    ): 'info' | 'default' | 'warning' | 'success' | 'danger' => {
      if (!status) return 'default'

      switch (status.toUpperCase()) {
        case 'SUCCESS':
        case 'PAID':
          return 'success'
        case 'PENDING':
          return 'warning'
        case 'FAILED':
        case 'CANCELLED':
          return 'danger'
        default:
          return 'default'
      }
    },
    []
  )

  const formatCurrency = useCallback(
    (amount: number | null | undefined): string => {
      if (!amount && amount !== 0) return '0 ₫'
      return `${amount.toLocaleString('vi-VN')} ₫`
    },
    []
  )

  const formatDate = useCallback(
    (dateString: string | null | undefined): string => {
      if (!dateString) return 'N/A'

      try {
        const date = new Date(dateString)
        if (Number.isNaN(date.getTime())) return 'N/A'
        return date.toLocaleString('vi-VN')
      } catch {
        return 'N/A'
      }
    },
    []
  )

  const getRegistrationTypeLabel = useCallback(
    (type: string | null | undefined): string => {
      if (!type) return 'N/A'
      return type === 'TRIAL'
        ? t('admin.booking.details.registrationTypes.trial')
        : t('admin.booking.details.registrationTypes.regular')
    },
    [t]
  )

  const getGroupTypeLabel = useCallback(
    (type: string | null | undefined): string => {
      if (!type) return 'N/A'
      return type === 'INDIVIDUAL'
        ? t('admin.booking.details.groupTypes.individual')
        : t('admin.booking.details.groupTypes.group')
    },
    [t]
  )

  const getCourseTypeLabel = useCallback(
    (type: string | null | undefined): string => {
      if (!type) return 'N/A'
      return type === 'ONLINE'
        ? t('admin.booking.details.courseTypes.online')
        : t('admin.booking.details.courseTypes.selfPaced')
    },
    [t]
  )

  const getStatusLabel = useCallback(
    (status: string | null | undefined): string => {
      if (!status) return 'N/A'
      const statusKey = status.toLowerCase()
      return t(`admin.booking.details.status.${statusKey}`, status)
    },
    [t]
  )

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
      </div>
    )
  }

  // Empty state
  if (!bookingDetails || !bookingDetails.booking) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="rounded-lg border border-gray-200 bg-white p-8 sm:p-12 text-center">
          <p className="text-sm sm:text-base text-gray-500">
            {t('admin.booking.details.errors.notFound')}
          </p>
          <button
            onClick={handleNavigateBack}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm sm:text-base text-white hover:bg-blue-700 transition-colors"
          >
            {t('admin.booking.details.actions.backToList')}
          </button>
        </div>
      </div>
    )
  }

  const { booking } = bookingDetails

  // Validate booking data
  if (!booking || !booking.course) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="rounded-lg border border-gray-200 bg-white p-8 sm:p-12 text-center">
          <p className="text-sm sm:text-base text-gray-500">
            {t('admin.booking.details.errors.invalidData')}
          </p>
          <button
            onClick={handleNavigateBack}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm sm:text-base text-white hover:bg-blue-700 transition-colors"
          >
            {t('admin.booking.details.actions.backToList')}
          </button>
        </div>
      </div>
    )
  }

  const showApproveButton = booking.bookingStatus === 'PENDING'
  const hasMembers = booking.members && booking.members.length > 0
  const hasTransactions =
    bookingDetails.transactions && bookingDetails.transactions.length > 0

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={handleNavigateBack}
          className="mb-4 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('admin.booking.details.actions.backToList')}
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              {t('admin.booking.details.title')} #{booking.id ?? 'N/A'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('admin.booking.details.fields.createdAt')}:{' '}
              {formatDate(bookingDetails.createdAt)}
            </p>
          </div>

          {showApproveButton && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsRejectDialogOpen(true)}
                disabled={isRejecting}
                className="flex items-center text-white gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-medium hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                <X className="h-4 w-4" />
                {t('admin.booking.details.actions.reject')}
              </button>
              <button
                onClick={handleApproveBooking}
                disabled={isApproving}
                className="flex items-center text-white gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-medium hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                <Check className="h-4 w-4" />
                {isApproving
                  ? t('admin.booking.details.actions.processing')
                  : t('admin.booking.details.actions.approve')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Booking Information Card */}
        <Card className="shadow-sm">
          <CardHeader className="border-b bg-muted/50">
            <div className="flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">
                {t('admin.booking.details.sections.bookingInfo')}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="space-y-4">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {t('admin.booking.details.fields.status')}
                </dt>
                <dd>
                  <Badge variant={getStatusBadgeClass(booking.bookingStatus)}>
                    {getStatusLabel(booking.bookingStatus)}
                  </Badge>
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-sm font-medium text-muted-foreground">
                  {t('admin.booking.details.fields.registrationType')}
                </dt>
                <dd className="text-sm font-semibold text-foreground">
                  {getRegistrationTypeLabel(booking.registrationType)}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-sm font-medium text-muted-foreground">
                  {t('admin.booking.details.fields.groupType')}
                </dt>
                <dd className="text-sm font-semibold text-foreground">
                  {getGroupTypeLabel(booking.groupType)}
                </dd>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <dt className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Coins className="h-4 w-4" />
                  {t('admin.booking.details.fields.totalAmount')}
                </dt>
                <dd className="text-lg font-bold text-primary">
                  {formatCurrency(booking.totalAmount)}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <CreditCard className="h-4 w-4" />
                  {t('admin.booking.details.fields.paymentStatus')}
                </dt>
                <dd>
                  <Badge variant={bookingDetails.isPaid ? 'success' : 'danger'}>
                    {bookingDetails.isPaid
                      ? t('admin.booking.details.status.paid')
                      : t('admin.booking.details.status.unpaid')}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Course Information Card */}
        <Card className="shadow-sm">
          <CardHeader className="border-b bg-muted/50">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">
                {t('admin.booking.details.sections.courseInfo')}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="space-y-4">
              <div className="flex items-center justify-between">
                <dt className="text-sm font-medium text-muted-foreground">
                  ID
                </dt>
                <dd className="text-sm font-mono text-foreground">
                  #{booking.course.id ?? 'N/A'}
                </dd>
              </div>

              <div className="pt-2 border-t">
                <dt className="text-sm font-medium text-muted-foreground mb-2">
                  {t('admin.booking.details.fields.courseName')}
                </dt>
                <dd className="text-base font-semibold text-foreground">
                  {booking.course.name ??
                    t('admin.booking.details.fields.noName')}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-sm font-medium text-muted-foreground">
                  {t('admin.booking.details.fields.courseType')}
                </dt>
                <dd className="text-sm font-semibold text-foreground">
                  {getCourseTypeLabel(booking.course.type)}
                </dd>
              </div>

              <div className="flex items-center justify-between">
                <dt className="text-sm font-medium text-muted-foreground">
                  {t('admin.booking.details.fields.status')}
                </dt>
                <dd>
                  <Badge variant={getStatusBadgeClass(booking.course.status)}>
                    {getStatusLabel(booking.course.status)}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Schedule Section */}
      {booking.scheduleDescription && (
        <Card className="mt-6 shadow-sm">
          <CardHeader className="border-b bg-muted/50">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">
                {t('admin.booking.details.fields.schedule')}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-sm text-foreground bg-muted/30 p-4 rounded-md whitespace-pre-line">
              {booking.scheduleDescription}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Members Section */}
      <Card className="mt-6 shadow-sm">
        <CardHeader className="border-b bg-muted/50">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">
              {t('admin.booking.details.sections.members')} (
              {bookingDetails.memberCount ?? 0})
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Stats Grid */}
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex flex-center rounded-lg bg-green-50 dark:bg-green-900/20 p-4 border border-green-200 dark:border-green-800">
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {t('admin.booking.details.members.approved')}:{'  '}
                {bookingDetails.approvedMemberCount ?? 0}
              </p>
            </div>
            <div className="flex flex-center rounded-lg bg-yellow-50 dark:bg-yellow-900/20 p-4 border border-yellow-200 dark:border-yellow-800">
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {t('admin.booking.details.members.waiting')}:{'  '}
                {bookingDetails.waitingMemberCount ?? 0}
              </p>
            </div>
            <div className="flex flex-center rounded-lg bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800">
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {t('admin.booking.details.members.rejected')}:{'  '}
                {bookingDetails.rejectedMemberCount ?? 0}
              </p>
            </div>
            <div className="flex flex-center rounded-lg bg-muted/50 p-4 border">
              <p className="text-2xl font-bold text-foreground">
                {t('admin.booking.details.members.total')}:{'  '}
                {bookingDetails.memberCount ?? 0}
              </p>
            </div>
          </div>

          {/* Members Table */}
          {hasMembers ? (
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-hidden rounded-lg border">
                  <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.members.table.userId')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.members.table.name')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.members.table.role')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.members.table.status')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-background">
                      {booking.members.map(member => {
                        if (!member || !member.userId) return null

                        return (
                          <tr
                            key={member.userId}
                            className="hover:bg-muted/50 transition-colors"
                          >
                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                              <div className="font-medium text-foreground">
                                {member.userId}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                              {member.name ?? 'N/A'}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                              {member.role ?? 'N/A'}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                              <Badge
                                variant={getStatusBadgeClass(member.status)}
                              >
                                {getStatusLabel(member.status)}
                              </Badge>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              {t('admin.booking.details.members.empty')}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Transactions */}
      {hasTransactions && (
        <Card className="mt-6 shadow-sm">
          <CardHeader className="border-b bg-muted/50">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">
                {t('admin.booking.details.sections.transactions')}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-hidden rounded-lg border">
                  <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t(
                            'admin.booking.details.transactions.table.reference'
                          )}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t(
                            'admin.booking.details.transactions.table.gateway'
                          )}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.transactions.table.amount')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.transactions.table.status')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {t('admin.booking.details.transactions.table.time')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-background">
                      {bookingDetails.transactions.map((transaction, index) => {
                        if (!transaction) return null

                        return (
                          <tr
                            key={`${transaction.reference}-${index}`}
                            className="hover:bg-muted/50 transition-colors"
                          >
                            <td className="whitespace-nowrap px-6 py-4 text-sm font-mono text-foreground">
                              {transaction.reference ?? 'N/A'}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                              {transaction.gateway ?? 'N/A'}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-foreground">
                              {formatCurrency(transaction.amount)}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                              <Badge
                                variant={getTransactionStatusBadgeClass(
                                  transaction.status
                                )}
                              >
                                {getStatusLabel(transaction.status)}
                              </Badge>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                              {formatDate(transaction.occurredAt)}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reject Confirmation Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {t('admin.booking.details.rejectDialog.title')}
            </DialogTitle>
            <DialogDescription>
              {t('admin.booking.details.rejectDialog.description')}
            </DialogDescription>
          </DialogHeader>

          {bookingDetails && booking && (
            <div className="space-y-3 py-4">
              <div className="flex items-center text-sm">
                <BookOpen className="h-4 w-4 mr-2 text-blue-600" />
                <span className="font-medium">
                  {booking.course?.name || 'N/A'}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                <strong>{t('admin.booking.details.fields.bookingId')}:</strong>{' '}
                #{booking.id}
              </div>
              <div className="text-sm text-muted-foreground">
                <strong>
                  {t('admin.booking.details.fields.totalAmount')}:
                </strong>{' '}
                {formatCurrency(booking.totalAmount)}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsRejectDialogOpen(false)}
              disabled={isRejecting}
            >
              {t('admin.booking.details.rejectDialog.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectBooking}
              disabled={isRejecting}
            >
              {isRejecting ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {t('admin.booking.details.actions.processing')}
                </>
              ) : (
                <>
                  <X className="h-4 w-4 mr-2" />
                  {t('admin.booking.details.rejectDialog.confirm')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default BookingDetail
