import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  Calendar,
  Clock,
  User,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  FileText,
  BookOpen,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'

import type {
  ScheduleChange,
  ApproveScheduleChangeRequest,
} from '@/models/schedule'
import {
  fetchAllAdminScheduleChanges,
  fetchPendingScheduleChanges,
  approveScheduleChange,
} from '@/services/api/adminScheduleChangeApi'
import { Separator } from '@/components/ui/separator'

export default function AdminScheduleChanges() {
  const { t } = useTranslation()
  const [scheduleChanges, setScheduleChanges] = useState<ScheduleChange[]>([])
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
  const [selectedScheduleChange, setSelectedScheduleChange] =
    useState<ScheduleChange | null>(null)

  // Form states
  const [rejectionReason, setRejectionReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { toast } = useToast()

  // Reset page khi thay đổi tab hoặc filter
  useEffect(() => {
    setCurrentPage(0)
  }, [activeTab])

  // Load data khi thay đổi pagination hoặc filter
  useEffect(() => {
    loadScheduleChanges()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, activeTab])

  const loadScheduleChanges = async () => {
    try {
      setLoading(true)
      let result

      if (activeTab === 'pending') {
        result = await fetchPendingScheduleChanges(currentPage, pageSize)
      } else if (activeTab === 'approved') {
        result = await fetchAllAdminScheduleChanges(
          'APPROVED',
          currentPage,
          pageSize
        )
      } else if (activeTab === 'rejected') {
        result = await fetchAllAdminScheduleChanges(
          'REJECTED',
          currentPage,
          pageSize
        )
      } else {
        result = await fetchAllAdminScheduleChanges(
          undefined,
          currentPage,
          pageSize
        )
      }

      setScheduleChanges(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
    } catch (error) {
      toast({
        title: t('admin.scheduleChange.toast.error'),
        description: t('admin.scheduleChange.toast.loadError'),
        variant: 'destructive',
      })
      setScheduleChanges([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setCurrentPage(newPage)
    }
  }

  const handlePageSizeChange = (newSize: string) => {
    const size = Number(newSize)
    if (!isNaN(size) && size > 0) {
      setPageSize(size)
      setCurrentPage(0)
    }
  }

  const handleApprove = async (id: string) => {
    if (!selectedScheduleChange) return

    try {
      setSubmitting(true)
      const requestData: ApproveScheduleChangeRequest = {
        approved: true,
        rejectionReason: '',
      }
      await approveScheduleChange(id, requestData)

      toast({
        title: t('admin.scheduleChange.toast.success'),
        description: t('admin.scheduleChange.toast.approveSuccess'),
      })

      setIsApproveDialogOpen(false)
      setSelectedScheduleChange(null)
      await loadScheduleChanges()
    } catch (error) {
      toast({
        title: t('admin.scheduleChange.toast.error'),
        description: t('admin.scheduleChange.toast.approveError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async () => {
    if (!selectedScheduleChange || !rejectionReason.trim()) {
      toast({
        title: t('admin.scheduleChange.toast.missingReason'),
        description: t('admin.scheduleChange.toast.enterReason'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      const requestData: ApproveScheduleChangeRequest = {
        approved: false,
        rejectionReason: rejectionReason.trim(),
      }
      await approveScheduleChange(
        selectedScheduleChange!.id.toString(),
        requestData
      )

      toast({
        title: t('admin.scheduleChange.toast.success'),
        description: t('admin.scheduleChange.toast.rejectSuccess'),
      })

      setIsRejectDialogOpen(false)
      setSelectedScheduleChange(null)
      setRejectionReason('')
      await loadScheduleChanges()
    } catch (error) {
      toast({
        title: t('admin.scheduleChange.toast.error'),
        description: t('admin.scheduleChange.toast.rejectError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openApproveDialog = (scheduleChange: ScheduleChange) => {
    setSelectedScheduleChange(scheduleChange)
    setIsApproveDialogOpen(true)
  }

  const openRejectDialog = (scheduleChange: ScheduleChange) => {
    setSelectedScheduleChange(scheduleChange)
    setRejectionReason('')
    setIsRejectDialogOpen(true)
  }

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return 'N/A'
    try {
      return format(new Date(dateString), 'dd/MM/yyyy', { locale: vi })
    } catch (error) {
      return 'Invalid date'
    }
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

  // Parse old slot from sessionInfo string and map to slot number
  const parseOldSlotFromSessionInfo = (
    sessionInfo: string | undefined
  ): { slotNumber: number; timeRange: string; date: string } | null => {
    if (!sessionInfo) {
      return null
    }

    try {
      const match = sessionInfo.match(
        /(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/
      )

      if (!match) {
        return null
      }

      const startDate = match[1]
      const startHour = parseInt(match[2])
      const startMinute = parseInt(match[3])

      const startTimeInMinutes = startHour * 60 + startMinute

      // Map time to slot number based on start times
      // Each slot is 90 minutes (1.5 hours), starting from 7:00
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

      if (!matchedSlot) {
        return null
      }

      return {
        slotNumber: matchedSlot.slot,
        timeRange: getSlotTime(matchedSlot.slot),
        date: startDate,
      }
    } catch (error) {
      return null
    }
  }

  // Generate page numbers for pagination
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
    const statusConfig: Record<
      string,
      {
        label: string
        variant: 'outline' | 'default' | 'destructive' | 'secondary'
        icon: React.ElementType
        className: string
      }
    > = {
      PENDING: {
        label: t('admin.scheduleChange.status.pending'),
        variant: 'outline',
        icon: AlertCircle,
        className: 'border-yellow-500 text-yellow-700',
      },
      APPROVED: {
        label: t('admin.scheduleChange.status.approved'),
        variant: 'default',
        icon: CheckCircle,
        className: 'bg-green-500',
      },
      REJECTED: {
        label: t('admin.scheduleChange.status.rejected'),
        variant: 'destructive',
        icon: XCircle,
        className: '',
      },
      CANCELLED: {
        label: t('admin.scheduleChange.status.cancelled'),
        variant: 'secondary',
        icon: XCircle,
        className: '',
      },
    }

    const config = statusConfig[status] || statusConfig.PENDING
    const Icon = config.icon

    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    )
  }

  // Component để render card (tránh duplicate code)
  const renderScheduleChangeCard = (scheduleChange: ScheduleChange) => {
    return (
      <Card key={scheduleChange.id} className="overflow-hidden">
        <CardContent className="p-6">
          {/* 3-column horizontal layout: Info | Reason | Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Column 1: Information (5 cols) */}
            <div className="lg:col-span-5 space-y-4 border-r border-gray-200">
              {/* Status and ID */}
              <div className="flex items-center gap-2">
                {getStatusBadge(scheduleChange.status)}
                <span className="text-xs text-muted-foreground">
                  #{scheduleChange.id}
                </span>
              </div>

              {/* Class Name and Tutor Info */}
              <div>
                <div className="flex items-start gap-2 text-base mb-2">
                  <BookOpen className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">
                      {scheduleChange.className || 'N/A'}
                    </span>
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <User className="h-4 w-4" />
                      <span>
                        {t('admin.scheduleChange.tutorInfo')}:{' '}
                        {scheduleChange.tutorName ? scheduleChange.tutorName + ' - ' + scheduleChange.tutorEmail : scheduleChange.tutorId}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Schedule Information */}
              <div className="space-y-3">
                {/* Date Row - Old and New on same line */}
                <div className="flex items-start gap-6 text-sm pb-3 border-b">
                  <div className="flex items-start gap-2 flex-1">
                    <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground mb-1">
                        {t('admin.scheduleChange.oldSchedule')}
                      </span>
                      <span className="font-medium">
                        {formatDateTime(scheduleChange.oldDate)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 flex-1">
                    <Calendar className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground mb-1">
                        {t('admin.scheduleChange.newSchedule')}
                      </span>
                      <span className="font-semibold text-blue-600">
                        {formatDateTime(scheduleChange.newDate)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Slot Row - Old and New on same line */}
                <div className="flex items-start gap-6 text-sm">
                  <div className="flex items-start gap-2 flex-1">
                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground mb-1">
                        {t('admin.scheduleChange.oldSlot')}
                      </span>
                      <span className="font-medium">
                        {(() => {
                          const oldSlot = parseOldSlotFromSessionInfo(
                            scheduleChange.sessionInfo
                          )
                          return oldSlot
                            ? `${t('admin.scheduleChange.slot')} ${oldSlot.slotNumber} (${oldSlot.timeRange})`
                            : 'N/A'
                        })()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 flex-1">
                    <Clock className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground mb-1">
                        {t('admin.scheduleChange.newSlot')}
                      </span>
                      <span className="font-semibold text-blue-600">
                        {t('admin.scheduleChange.slot')}{' '}
                        {scheduleChange.newSlot} (
                        {getSlotTime(scheduleChange.newSlot)})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Reason (4 cols) */}
            <div className="lg:col-span-4 flex flex-col space-y-2 border-r border-gray-200">
              <Label className="text-sm font-medium">
                {t('admin.scheduleChange.requestContent')}:
              </Label>
              <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md flex-1">
                {scheduleChange.content || t('admin.scheduleChange.noContent')}
              </div>
            </div>

            {/* Column 3: Actions (3 cols) */}
            <div className="lg:col-span-3 flex flex-col justify-center space-y-2">
              {scheduleChange.status === 'PENDING' ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => openApproveDialog(scheduleChange)}
                    className="bg-green-600 hover:bg-green-700 w-1/2 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {t('admin.scheduleChange.approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => openRejectDialog(scheduleChange)}
                    className="w-1/2"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    {t('admin.scheduleChange.reject')}
                  </Button>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground italic">
                  {scheduleChange.status === 'APPROVED' &&
                    t('admin.scheduleChange.status.approved')}
                  {scheduleChange.status === 'REJECTED' &&
                    t('admin.scheduleChange.status.rejected')}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-8 w-8 text-orange-600" />
            {t('admin.scheduleChange.title')}
          </h1>
          <p className="text-gray-600 mt-1">
            {t('admin.scheduleChange.subtitle')}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-end">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all">
                  {t('admin.scheduleChange.allTab')}
                </TabsTrigger>
                <TabsTrigger value="pending">
                  {t('admin.scheduleChange.pendingTab')}
                </TabsTrigger>
                <TabsTrigger value="approved">
                  {t('admin.scheduleChange.approvedTab')}
                </TabsTrigger>
                <TabsTrigger value="rejected">
                  {t('admin.scheduleChange.rejectedTab')}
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
          ) : scheduleChanges.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {activeTab === 'pending'
                  ? t('admin.scheduleChange.noPendingRequests')
                  : t('admin.scheduleChange.noRequests')}
              </p>
              <p className="text-sm text-muted-foreground">
                {activeTab === 'pending'
                  ? t('admin.scheduleChange.allProcessed')
                  : t('admin.scheduleChange.noRequestsYet')}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {scheduleChanges.map(renderScheduleChangeCard)}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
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
                            currentPage >= totalPages - 1
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  <div className="text-sm text-muted-foreground">
                    {t('admin.scheduleChange.total')}:{' '}
                    <strong>{totalElements}</strong>{' '}
                    {t('admin.scheduleChange.requests')}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('admin.scheduleChange.approveDialog.title')}
            </DialogTitle>
            <DialogDescription>
              {t('admin.scheduleChange.approveDialog.description')}
            </DialogDescription>
          </DialogHeader>
          {selectedScheduleChange && (
            <div className="space-y-2 py-4">
              <div className="text-sm">
                <span className="font-medium">
                  {t('admin.scheduleChange.className')}:{' '}
                </span>
                {selectedScheduleChange.className || 'N/A'}
              </div>
              <div className="text-sm">
                <span className="font-medium">
                  {t('admin.scheduleChange.oldSchedule')}:{' '}
                </span>
                {formatDateTime(selectedScheduleChange.oldDate)}
              </div>
              <div className="text-sm">
                <span className="font-medium">
                  {t('admin.scheduleChange.newSchedule')}:{' '}
                </span>
                {formatDateTime(selectedScheduleChange.newDate)} -{' '}
                {t('admin.scheduleChange.slot')}{' '}
                {selectedScheduleChange.newSlot} (
                {getSlotTime(selectedScheduleChange.newSlot)})
              </div>
              <div className="text-sm">
                <span className="font-medium">
                  {t('admin.scheduleChange.content')}:{' '}
                </span>
                {selectedScheduleChange.content || 'N/A'}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsApproveDialogOpen(false)}
              disabled={submitting}
            >
              {t('admin.scheduleChange.approveDialog.cancel')}
            </Button>
            <Button
              onClick={() =>
                handleApprove(selectedScheduleChange!.id.toString())
              }
              disabled={submitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('admin.scheduleChange.approveDialog.processing')}
                </>
              ) : (
                t('admin.scheduleChange.approveDialog.confirm')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('admin.scheduleChange.rejectDialog.title')}
            </DialogTitle>
            <DialogDescription>
              {t('admin.scheduleChange.rejectDialog.description')}
            </DialogDescription>
          </DialogHeader>
          {selectedScheduleChange && (
            <div className="space-y-4 py-4">
              <div className="text-sm space-y-2">
                <div>
                  <span className="font-medium">
                    {t('admin.scheduleChange.className')}:{' '}
                  </span>
                  {selectedScheduleChange.className || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">
                    {t('admin.scheduleChange.newSchedule')}:{' '}
                  </span>
                  {formatDateTime(selectedScheduleChange.newDate)} -{' '}
                  {t('admin.scheduleChange.slot')}{' '}
                  {selectedScheduleChange.newSlot} (
                  {getSlotTime(selectedScheduleChange.newSlot)})
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rejection-reason">
                  {t('admin.scheduleChange.rejectDialog.reasonLabel')} *
                </Label>
                <Textarea
                  id="rejection-reason"
                  placeholder={t(
                    'admin.scheduleChange.rejectDialog.reasonPlaceholder'
                  )}
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  rows={4}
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
              {t('admin.scheduleChange.rejectDialog.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={submitting || !rejectionReason.trim()}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('admin.scheduleChange.rejectDialog.processing')}
                </>
              ) : (
                t('admin.scheduleChange.rejectDialog.confirm')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
