import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  Calendar,
  Clock,
  BookOpen,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  User,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'

import {
  fetchAllAdminExceptions,
  fetchPendingExceptions,
  approveException,
} from '@/services/api/exceptionApi'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ExceptionData } from '@/models/exception'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'

export default function AdminExceptions() {
  const { t } = useTranslation()
  const [exceptions, setExceptions] = useState<ExceptionData[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<string>('all')

  // Pagination states
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  // Dialog states
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const [selectedException, setSelectedException] =
    useState<ExceptionData | null>(null)

  // Form states
  const [rejectionReason, setRejectionReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { toast } = useToast()

  useEffect(() => {
    setCurrentPage(0)
  }, [activeTab])

  useEffect(() => {
    loadExceptions()
  }, [currentPage, pageSize, activeTab])

  const loadExceptions = async () => {
    try {
      setLoading(true)
      let result

      if (activeTab === 'pending') {
        result = await fetchPendingExceptions(currentPage, pageSize)
      } else if (activeTab === 'approved') {
        result = await fetchAllAdminExceptions(
          'APPROVED',
          currentPage,
          pageSize
        )
      } else if (activeTab === 'rejected') {
        result = await fetchAllAdminExceptions(
          'REJECTED',
          currentPage,
          pageSize
        )
      } else {
        result = await fetchAllAdminExceptions(undefined, currentPage, pageSize)
      }
      setExceptions(result.content)
      setTotalPages(result.totalPages)
      setTotalElements(result.totalElements)
    } catch (error) {
      toast({
        title: t('admin.exception.toast.error'),
        description: t('admin.exception.toast.loadError'),
        variant: 'destructive',
      })
      setExceptions([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  const handlePageSizeChange = (newSize: string) => {
    const size = Number(newSize)
    if (!isNaN(size) && size > 0) {
      setPageSize(size)
      setCurrentPage(0)
    }
  }

  const handleApprove = async () => {
    if (!selectedException) return

    try {
      setSubmitting(true)
      await approveException({
        exceptionId: selectedException.id,
        approved: true,
      })

      toast({
        title: t('admin.exception.toast.success'),
        description: t('admin.exception.toast.approveSuccess'),
      })

      setIsApproveDialogOpen(false)
      setSelectedException(null)
      loadExceptions()
    } catch (error) {
      toast({
        title: t('admin.exception.toast.error'),
        description: t('admin.exception.toast.approveError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async () => {
    if (!selectedException || !rejectionReason.trim()) {
      toast({
        title: t('admin.exception.toast.missingReason'),
        description: t('admin.exception.toast.enterReason'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      await approveException({
        exceptionId: selectedException.id,
        approved: false,
        rejectionReason: rejectionReason.trim(),
      })

      toast({
        title: t('admin.exception.toast.success'),
        description: t('admin.exception.toast.rejectSuccess'),
      })

      setIsRejectDialogOpen(false)
      setSelectedException(null)
      setRejectionReason('')
      loadExceptions()
    } catch (error) {
      toast({
        title: t('admin.exception.toast.error'),
        description: t('admin.exception.toast.rejectError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openApproveDialog = (exception: ExceptionData) => {
    setSelectedException(exception)
    setIsApproveDialogOpen(true)
  }

  const openRejectDialog = (exception: ExceptionData) => {
    setSelectedException(exception)
    setRejectionReason('')
    setIsRejectDialogOpen(true)
  }

  const formatDateTime = (dateTimeString: string) => {
    return format(new Date(dateTimeString), 'dd/MM/yyyy HH:mm', { locale: vi })
  }

  const formatTimeRange = (startTime: string, endTime: string): string => {
    const start = startTime.split(':').slice(0, 2).join(':')
    const end = endTime.split(':').slice(0, 2).join(':')
    return `${start} - ${end}`
  }

  const getSlotTime = (slotNumber: number): string => {
    const slotTimes: Record<number, string> = {
      1: '07:00 - 08:30',
      2: '08:30 - 10:00',
      3: '10:00 - 11:30',
      4: '11:30 - 13:00',
      5: '13:00 - 14:30',
      6: '14:30 - 16:00',
      7: '16:00 - 17:30',
      8: '17:30 - 19:00',
      9: '19:00 - 20:30',
      10: '20:30 - 22:00',
    }
    return slotTimes[slotNumber] || 'N/A'
  }

  const parseSlotFromTime = (
    startTime: string
  ): { slotNumber: number; timeRange: string } | null => {
    try {
      // Extract time portion from ISO datetime string (e.g., "2025-12-19T14:30:00" -> "14:30:00")
      const extractTime = (datetime: string): string => {
        if (datetime.includes('T')) {
          return datetime.split('T')[1]
        }
        return datetime
      }

      const startTimeOnly = extractTime(startTime)
      const [startHour, startMinute] = startTimeOnly.split(':').map(Number)
      const startTimeInMinutes = startHour * 60 + startMinute

      const slotMappings: Array<{ start: number; end: number; slot: number }> =
        [
          { start: 420, end: 510, slot: 1 }, // 07:00 - 08:30
          { start: 510, end: 600, slot: 2 }, // 08:30 - 10:00
          { start: 600, end: 690, slot: 3 }, // 10:00 - 11:30
          { start: 690, end: 780, slot: 4 }, // 11:30 - 13:00
          { start: 780, end: 870, slot: 5 }, // 13:00 - 14:30
          { start: 870, end: 960, slot: 6 }, // 14:30 - 16:00
          { start: 960, end: 1050, slot: 7 }, // 16:00 - 17:30
          { start: 1050, end: 1140, slot: 8 }, // 17:30 - 19:00
          { start: 1140, end: 1230, slot: 9 }, // 19:00 - 20:30
          { start: 1230, end: 1320, slot: 10 }, // 20:30 - 22:00
        ]

      const matchedSlot = slotMappings.find(
        mapping =>
          startTimeInMinutes >= mapping.start &&
          startTimeInMinutes < mapping.end
      )

      if (!matchedSlot) return null

      return {
        slotNumber: matchedSlot.slot,
        timeRange: getSlotTime(matchedSlot.slot),
      }
    } catch (error) {
      return null
    }
  }

  const isFirstPage = currentPage === 0
  const isLastPage = currentPage >= totalPages - 1

  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = []
    const maxVisible = 5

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            {t('common.statusBadge.pending')}
          </Badge>
        )
      case 'APPROVED':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            {t('common.statusBadge.approved')}
          </Badge>
        )
      case 'REJECTED':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            {t('common.statusBadge.rejected')}
          </Badge>
        )
      case 'CANCELLED':
        return (
          <Badge variant="outline" className="text-gray-600">
            <XCircle className="h-3 w-3 mr-1" />
            {t('common.statusBadge.cancelled')}
          </Badge>
        )
      default:
        return null
    }
  }

  // Render exception card
  const renderExceptionCard = (exception: ExceptionData) => {
    return (
      <Card key={exception.id} className="overflow-hidden">
        <CardContent className="p-6">
          {/* 3-column horizontal layout: Info | Reason | Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Column 1: Information (5 cols) */}
            <div className="lg:col-span-5 space-y-4 border-r border-gray-200">
              {/* Status and ID */}
              <div className="flex items-center gap-2">
                {getStatusBadge(exception.status)}
                <span className="text-xs text-muted-foreground">
                  #{exception.id}
                </span>
              </div>

              {/* Class Name and Session Info */}
              <div>
                <div className="flex items-start gap-2 text-base mb-2">
                  <BookOpen className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">{exception.className}</span>
                    {exception.sessionTopic && (
                      <span className="text-sm text-muted-foreground block mt-1">
                        Session {exception.sessionNumber}:{' '}
                        {exception.sessionTopic}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {t('admin.exception.createdAt')}:{' '}
                  {formatDateTime(exception.createdAt)}
                </div>
              </div>

              <Separator />

              {/* Schedule Information */}
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground mb-1">
                      {t('admin.exception.sessionDate')}
                    </span>
                    <span className="font-medium">
                      {format(
                        new Date(exception.sessionDate),
                        'EEE, dd/MM/yyyy',
                        { locale: vi }
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground mb-1">
                      {t('admin.exception.timeSlot')}
                    </span>
                    <span className="font-medium">
                      {(() => {
                        const slot = parseSlotFromTime(
                          exception.sessionStartTime
                        )
                        return slot
                          ? `Slot ${slot.slotNumber} (${slot.timeRange})`
                          : formatTimeRange(
                            exception.sessionStartTime,
                            exception.sessionEndTime
                          )
                      })()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Reason (4 cols) */}
            <div className="lg:col-span-4 flex flex-col space-y-2 border-r border-gray-200">
              <Label className="text-sm font-medium">
                {t('admin.exception.reason')}:
              </Label>
              <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md flex-1">
                {exception.reason}
              </div>
            </div>

            {/* Column 3: Actions (3 cols) */}
            <div className="lg:col-span-3 flex flex-col justify-center space-y-2">
              {exception.status === 'PENDING' ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => openApproveDialog(exception)}
                    className="bg-green-600 hover:bg-green-700 w-1/2 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {t('admin.exception.approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => openRejectDialog(exception)}
                    className="w-1/2"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    {t('admin.exception.reject')}
                  </Button>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground italic">
                  {exception.status === 'APPROVED' &&
                    t('common.statusBadge.approved')}
                  {exception.status === 'REJECTED' &&
                    t('common.statusBadge.rejected')}
                </div>
              )}
            </div>
          </div>

          {/* Approval/Rejection Info - Always visible when present */}
          {((exception.status === 'APPROVED' && exception.approvedByName) ||
            (exception.status === 'REJECTED' && exception.rejectionReason)) && (
              <div className="mt-4 pt-4 border-t space-y-3">
                {/* Approved Info */}
                {exception.status === 'APPROVED' && exception.approvedByName && (
                  <div className="p-3 bg-green-50 rounded-md border border-green-200">
                    <p className="text-sm font-medium mb-1 flex items-center gap-2 text-green-800">
                      <CheckCircle className="h-4 w-4" />
                      {t('admin.exception.approvalInfo')}:
                    </p>
                    <div className="text-sm text-green-700 pl-6 space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3" />
                        <span className="font-medium">
                          {t('admin.exception.approver')}
                        </span>{' '}
                        {exception.approvedByName}
                      </div>
                      {exception.approvedAt && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          <span className="font-medium">
                            {t('admin.exception.time')}:
                          </span>{' '}
                          {formatDateTime(exception.approvedAt)}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Rejection Info */}
                {exception.status === 'REJECTED' && exception.rejectionReason && (
                  <div className="p-3 bg-red-50 rounded-md border border-red-200">
                    <p className="text-sm font-medium mb-1 flex items-center gap-2 text-red-800">
                      <XCircle className="h-4 w-4" />
                      {t('admin.exception.rejectionReason')}:
                    </p>
                    <p className="text-sm text-red-700 pl-6">
                      {exception.rejectionReason}
                    </p>
                    {exception.approvedByName && (
                      <div className="text-sm text-red-600 pl-6 mt-2">
                        {t('admin.exception.rejectedBy')}:{' '}
                        {exception.approvedByName}
                        {exception.approvedAt &&
                          ` - ${formatDateTime(exception.approvedAt)}`}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <AlertCircle className="h-8 w-8 text-orange-600" />
            {t('admin.exception.adminTitle')}
          </h1>
          <p className="text-gray-600 mt-1">
            {t('admin.exception.adminSubtitle')}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-end">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all">
                  {t('admin.exception.allTab')}
                </TabsTrigger>
                <TabsTrigger value="pending">
                  {t('admin.exception.pendingTab')}
                </TabsTrigger>
                <TabsTrigger value="approved">
                  {t('admin.exception.approvedTab')}
                </TabsTrigger>
                <TabsTrigger value="rejected">
                  {t('admin.exception.rejectedTab')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
            </div>
          ) : exceptions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {activeTab === 'pending'
                  ? t('admin.exception.noPendingRequests')
                  : t('admin.exception.noRequests')}
              </p>
              <p className="text-sm text-muted-foreground">
                {activeTab === 'pending'
                  ? t('admin.exception.allProcessed')
                  : t('admin.exception.noRequestsYet')}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {exceptions.map(renderExceptionCard)}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  {/* Left: Page Size Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      Hiển thị:
                    </span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={handlePageSizeChange}
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Center: Pagination Component */}
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setCurrentPage(0)}
                          className={
                            isFirstPage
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
                              onClick={() => setCurrentPage(page)}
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
                          onClick={() => setCurrentPage(totalPages - 1)}
                          className={
                            isLastPage
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  {/* Right: Info Text */}
                  <div className="text-sm text-muted-foreground">
                    {t('admin.exception.total')}:{' '}
                    <strong>{totalElements}</strong>{' '}
                    {t('admin.exception.requests')}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {t('admin.exception.approveDialog.title')}
            </DialogTitle>
            <DialogDescription>
              {t('admin.exception.approveDialog.description')}
            </DialogDescription>
          </DialogHeader>

          {selectedException && (
            <div className="space-y-3 py-4">
              <div className="flex items-center text-sm">
                <BookOpen className="h-4 w-4 mr-2 text-blue-600" />
                <span className="font-medium">
                  {selectedException.className}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  {format(
                    new Date(selectedException.sessionDate),
                    'EEE, dd/MM/yyyy',
                    { locale: vi }
                  )}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  {(() => {
                    const slot = parseSlotFromTime(
                      selectedException.sessionStartTime
                    )
                    return slot
                      ? `Slot ${slot.slotNumber} (${slot.timeRange})`
                      : formatTimeRange(
                        selectedException.sessionStartTime,
                        selectedException.sessionEndTime
                      )
                  })()}
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-md">
                <p className="text-sm font-medium mb-1">
                  {t('admin.exception.approveDialog.reasonLabel')}:
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedException.reason}
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsApproveDialogOpen(false)}
              disabled={submitting}
            >
              {t('admin.exception.approveDialog.cancel')}
            </Button>
            <Button
              onClick={handleApprove}
              disabled={submitting}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('admin.exception.approveDialog.processing')}
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {t('admin.exception.approveDialog.confirm')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('admin.exception.rejectDialog.title')}</DialogTitle>
            <DialogDescription>
              {t('admin.exception.rejectDialog.description')}
            </DialogDescription>
          </DialogHeader>

          {selectedException && (
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <BookOpen className="h-4 w-4 mr-2 text-blue-600" />
                <span className="font-medium">
                  {selectedException.className}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  {format(
                    new Date(selectedException.sessionDate),
                    'EEE, dd/MM/yyyy',
                    { locale: vi }
                  )}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  {(() => {
                    const slot = parseSlotFromTime(
                      selectedException.sessionStartTime
                    )
                    return slot
                      ? `Slot ${slot.slotNumber} (${slot.timeRange})`
                      : formatTimeRange(
                        selectedException.sessionStartTime,
                        selectedException.sessionEndTime
                      )
                  })()}
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-md ">
                <p className="text-sm font-medium mb-1">
                  {t('admin.exception.rejectDialog.teacherReason')}:
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedException.reason}
                </p>
              </div>

              <div>
                <Label>{t('admin.exception.rejectDialog.reasonLabel')} *</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  placeholder={t(
                    'admin.exception.rejectDialog.reasonPlaceholder'
                  )}
                  rows={4}
                  className="mt-2"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsRejectDialogOpen(false)}
              disabled={submitting}
            >
              {t('admin.exception.rejectDialog.cancel')}
            </Button>
            <Button
              onClick={handleReject}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('admin.exception.rejectDialog.processing')}
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  {t('admin.exception.rejectDialog.confirm')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
