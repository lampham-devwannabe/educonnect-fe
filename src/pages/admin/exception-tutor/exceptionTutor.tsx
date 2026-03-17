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
  Trash2,
  Edit,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

import {
  fetchTutorExceptions,
  updateException,
  deleteException,
} from '@/services/api/exceptionApi'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { ExceptionData } from '@/models/exception'

import { getStatusBadge } from '@/utils/badge'
import { useToast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'


export default function TutorExceptions() {
  const { t } = useTranslation()
  const [exceptions, setExceptions] = useState<ExceptionData[]>([])
  const [filteredExceptions, setFilteredExceptions] = useState<ExceptionData[]>(
    []
  )
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  // Pagination states
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  // Dialog states
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedException, setSelectedException] =
    useState<ExceptionData | null>(null)

  // Form states
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set())

  const { toast } = useToast()

  useEffect(() => {
    loadExceptions()
  }, [])

  useEffect(() => {
    filterExceptions()
  }, [statusFilter, exceptions, currentPage, pageSize])

  const loadExceptions = async () => {
    try {
      setLoading(true)
      const data = await fetchTutorExceptions()
      console.log('Fetched exceptions:', data)
      setExceptions(data)
    } catch (error) {
      toast({
        title: t('exceptionTutor.toast.error'),
        description: t('exceptionTutor.toast.fetchError'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }



  const filterExceptions = () => {
    let filtered = exceptions

    if (statusFilter !== 'ALL') {
      filtered = exceptions.filter(ex => ex.status === statusFilter)
    }

    setTotalElements(filtered.length)
    setTotalPages(Math.ceil(filtered.length / pageSize))

    // Paginate filtered results
    const startIndex = currentPage * pageSize
    const endIndex = startIndex + pageSize
    setFilteredExceptions(filtered.slice(startIndex, endIndex))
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



  const handleUpdateException = async () => {
    if (!selectedException || !reason.trim()) {
      toast({
        title: t('exceptionTutor.toast.missingInfo'),
        description: t('exceptionTutor.toast.missingReason'),
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)
      await updateException(selectedException.id, { reason: reason.trim() })

      toast({
        title: t('exceptionTutor.toast.success'),
        description: t('exceptionTutor.toast.updateSuccess'),
      })

      setIsEditDialogOpen(false)
      setSelectedException(null)
      setReason('')
      loadExceptions()
    } catch (error) {
      toast({
        title: t('exceptionTutor.toast.error'),
        description: t('exceptionTutor.toast.updateError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteException = async () => {
    if (!selectedException) return

    try {
      setSubmitting(true)
      await deleteException(selectedException.id)

      toast({
        title: t('exceptionTutor.toast.success'),
        description: t('exceptionTutor.toast.deleteSuccess'),
      })

      setIsDeleteDialogOpen(false)
      setSelectedException(null)
      loadExceptions()
    } catch (error) {
      toast({
        title: t('exceptionTutor.toast.error'),
        description: t('exceptionTutor.toast.deleteError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openEditDialog = (exception: ExceptionData) => {
    setSelectedException(exception)
    setReason(exception.rejectionReason || '')
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (exception: ExceptionData) => {
    setSelectedException(exception)
    setIsDeleteDialogOpen(true)
  }

  const toggleCardExpansion = (id: number) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const formatDateTime = (dateTimeString: string) => {
    return format(new Date(dateTimeString), 'dd/MM/yyyy HH:mm', { locale: vi })
  }

  const formatTimeRange = (startTime: string, endTime: string): string => {
    const start = new Date(startTime)
    const end = new Date(endTime)

    const format = (d: Date) =>
      d.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })

    return ` ${format(start)} - ${format(end)}`
  }

  const stats = {
    total: exceptions.length,
    pending: exceptions.filter(ex => ex.status === 'PENDING').length,
    approved: exceptions.filter(ex => ex.status === 'APPROVED').length,
    rejected: exceptions.filter(ex => ex.status === 'REJECTED').length,
  }

  const isFirstPage = currentPage === 0
  const isLastPage = currentPage >= totalPages - 1

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">
            {t('admin.exception.tutorTitle')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('admin.exception.tutorSubtitle')}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('exceptionTutor.stats.total')}
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('exceptionTutor.stats.pending')}
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.pending}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('exceptionTutor.stats.approved')}
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.approved}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t('exceptionTutor.stats.rejected')}
            </CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats.rejected}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <Label>{t('exceptionTutor.filter.label')}</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    {t('exceptionTutor.filter.all')}
                  </SelectItem>
                  <SelectItem value="PENDING">
                    {t('exceptionTutor.filter.pending')}
                  </SelectItem>
                  <SelectItem value="APPROVED">
                    {t('exceptionTutor.filter.approved')}
                  </SelectItem>
                  <SelectItem value="REJECTED">
                    {t('exceptionTutor.filter.rejected')}
                  </SelectItem>
                  <SelectItem value="CANCELLED">
                    {t('exceptionTutor.filter.cancelled')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exceptions List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {t('exceptionTutor.list.title')} ({totalElements})
            </CardTitle>
            {totalPages > 0 && (
              <span className="text-sm text-muted-foreground">
                {t('exceptionTutor.list.page')} {currentPage + 1} / {totalPages}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">
                  {t('exceptionTutor.list.loading')}
                </p>
              </div>
            </div>
          ) : filteredExceptions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {t('exceptionTutor.empty.title')}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                {statusFilter !== 'ALL'
                  ? t('exceptionTutor.empty.descriptionFilter')
                  : t('exceptionTutor.empty.descriptionFirst')}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {filteredExceptions.map(exception => {
                  const isExpanded = expandedCards.has(exception.id)

                  return (
                    <Card key={exception.id} className="overflow-hidden">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          {/* Header Row */}
                          <div className="flex justify-between items-start">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-2">
                                {getStatusBadge(exception.status)}
                                <span className="text-sm text-muted-foreground">
                                  #{exception.id}
                                </span>
                              </div>

                              <div className="flex items-center text-sm">
                                <BookOpen className="h-4 w-4 mr-2 text-blue-600" />
                                <span className="font-medium">
                                  {exception.className}
                                </span>
                                {exception.sessionTopic && (
                                  <span className="ml-2 text-muted-foreground">
                                    - {exception.sessionTopic}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center text-muted-foreground">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  <span className="font-medium">
                                    {format(
                                      new Date(exception.sessionDate),
                                      'EEE, dd/MM/yyyy',
                                      { locale: vi }
                                    )}
                                  </span>
                                </div>
                                <div className="flex items-center text-muted-foreground">
                                  <Clock className="h-4 w-4 mr-2" />
                                  <span className="font-medium">
                                    {formatTimeRange(
                                      exception.sessionStartTime,
                                      exception.sessionEndTime
                                    )}
                                  </span>
                                </div>
                              </div>

                              <div className="text-xs text-muted-foreground">
                                {t('exceptionTutor.list.createdAt')}:{' '}
                                {formatDateTime(exception.createdAt)}
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {/* Toggle Button */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  toggleCardExpansion(exception.id)
                                }
                                className="h-8 px-3"
                              >
                                <span className="mr-1.5 text-sm">
                                  {t('exceptionTutor.card.detail')}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </Button>

                              {exception.canModify && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openEditDialog(exception)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openDeleteDialog(exception)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Expandable Content */}
                          {isExpanded && (
                            <div className="pt-3 border-t space-y-3">
                              {exception.reason && (
                                <div className="p-3 bg-gray-50 rounded-md">
                                  <p className="text-sm font-medium mb-1 flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4" />
                                    {t('exceptionTutor.card.reason')}
                                  </p>
                                  <p className="text-sm text-muted-foreground pl-6">
                                    {exception.reason}
                                  </p>
                                </div>
                              )}

                              {exception.status === 'APPROVED' &&
                                exception.approvedByName && (
                                  <div className="p-3 bg-green-50 rounded-md border border-green-200">
                                    <p className="text-sm font-medium mb-1 flex items-center gap-2 text-green-800">
                                      <CheckCircle className="h-4 w-4" />
                                      {t('exceptionTutor.card.approvalInfo')}
                                    </p>
                                    <div className="text-sm text-green-700 pl-6 space-y-1">
                                      <div>
                                        <span className="font-medium">
                                          {t('exceptionTutor.card.approver')}
                                        </span>{' '}
                                        {exception.approvedByName}
                                      </div>
                                      {exception.approvedAt && (
                                        <div>
                                          <span className="font-medium">
                                            {t('exceptionTutor.card.time')}
                                          </span>{' '}
                                          {formatDateTime(exception.approvedAt)}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                              {exception.status === 'REJECTED' &&
                                exception.rejectionReason && (
                                  <div className="p-3 bg-red-50 rounded-md border border-red-200">
                                    <p className="text-sm font-medium mb-1 flex items-center gap-2 text-red-800">
                                      <XCircle className="h-4 w-4" />
                                      {t('exceptionTutor.card.rejectionReason')}
                                    </p>
                                    <p className="text-sm text-red-700 pl-6">
                                      {exception.rejectionReason}
                                    </p>
                                  </div>
                                )}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {/* Pagination Controls */}

              <div className="flex items-center justify-between mt-6 pt-4 border-t">
                {/* Left: Page Size Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {t('exceptionTutor.pagination.show')}:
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

                {/* Center: Pagination */}
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={e => {
                          e.preventDefault()
                          if (!isFirstPage && !loading) {
                            handlePageChange(currentPage - 1)
                          }
                        }}
                        className={
                          isFirstPage || loading
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>

                    {getPageNumbers().map((page, index) =>
                      page === 'ellipsis' ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={e => {
                              e.preventDefault()
                              if (!loading) {
                                handlePageChange(page as number)
                              }
                            }}
                            isActive={currentPage === page}
                            className={
                              loading
                                ? 'pointer-events-none opacity-50'
                                : 'cursor-pointer'
                            }
                          >
                            {(page as number) + 1}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    )}

                    <PaginationItem>
                      <PaginationNext
                        onClick={e => {
                          e.preventDefault()
                          if (!isLastPage && !loading) {
                            handlePageChange(currentPage + 1)
                          }
                        }}
                        className={
                          isLastPage || loading
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>

                {/* Right: Info Text */}
                <div className="text-sm text-muted-foreground">
                  {t('exceptionTutor.pagination.show')}{' '}
                  <strong>
                    {filteredExceptions.length === 0
                      ? 0
                      : currentPage * pageSize + 1}
                  </strong>{' '}
                  {t('exceptionTutor.pagination.to')}{' '}
                  <strong>
                    {Math.min((currentPage + 1) * pageSize, totalElements)}
                  </strong>{' '}
                  {t('exceptionTutor.pagination.of')}{' '}
                  <strong>{totalElements}</strong>{' '}
                  {t('exceptionTutor.pagination.items')}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>



      {/* Edit Exception Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('exceptionTutor.editDialog.title')}</DialogTitle>
            <DialogDescription>
              {t('exceptionTutor.editDialog.description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Lý do nghỉ</Label>
              <Textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="Nhập lý do xin nghỉ..."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={submitting}
            >
              {t('exceptionTutor.createDialog.cancel')}
            </Button>
            <Button onClick={handleUpdateException} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('exceptionTutor.editDialog.updating')}
                </>
              ) : (
                t('exceptionTutor.editDialog.update')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('exceptionTutor.deleteDialog.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('exceptionTutor.deleteDialog.description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>
              {t('exceptionTutor.createDialog.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteException}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('exceptionTutor.deleteDialog.deleting')}
                </>
              ) : (
                t('exceptionTutor.deleteDialog.delete')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
