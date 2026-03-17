import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Calendar,
  RefreshCw,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from '@/hooks/useToast'
import { useTranslation } from 'react-i18next'

import {
  getPendingVerifications,
  getVerificationsByStage,
} from '@/services/api/adminVerifyApi'

type StageType =
  | 'ALL'
  | 'DOCUMENT_REVIEW'
  | 'COMPLETED'
  | 'REJECTED'
  | 'REVISION'

export default function VerificationList() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [processes, setProcesses] = useState<any[]>([])

  // Filters
  const [selectedStage, setSelectedStage] = useState<StageType>('ALL')

  // Pagination
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  useEffect(() => {
    loadData()
  }, [selectedStage, currentPage, pageSize])

  const loadData = async () => {
    try {
      setLoading(true)

      let response
      if (selectedStage === 'ALL') {
        response = await getPendingVerifications({
          page: currentPage,
          size: pageSize,
          sort: 'startedAt',
        })
      } else {
        response = await getVerificationsByStage({
          stage: selectedStage,
          page: currentPage,
          size: pageSize,
          sort: 'startedAt',
        })
      }

      if (response) {
        setProcesses(response.content)
        setTotalPages(response.totalPages)
        setTotalElements(response.totalElements)
      }
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('verification.errors.loadFailed'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  const getStageBadge = (stage: string) => {
    const stageMap = {
      DOCUMENT_REVIEW: {
        label: t('verification.stages.documentReview'),
        className: 'bg-blue-100 text-blue-800',
        icon: FileText,
      },
      COMPLETED: {
        label: t('verification.stages.completed'),
        className: 'bg-green-100 text-green-800',
        icon: CheckCircle,
      },
      REJECTED: {
        label: t('verification.stages.rejected'),
        className: 'bg-red-100 text-red-800',
        icon: XCircle,
      },
      REVISION: {
        label: t('verification.stages.revision'),
        className: 'bg-yellow-100 text-yellow-800',
        icon: RefreshCw,
      },
    }

    const stageInfo = stageMap[stage as keyof typeof stageMap]
    const Icon = stageInfo?.icon || Clock

    return (
      <Badge className={stageInfo?.className || ''}>
        <Icon className="h-3 w-3 mr-1" />
        {stageInfo?.label || stage}
      </Badge>
    )
  }

  // Use all processes without filtering
  const filteredProcesses = processes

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

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-8 w-8 text-orange-600" />
            {t('verification.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('verification.subtitle')}</p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw
            className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`}
          />
          {t('verification.refresh')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex gap-2">
              <Select
                value={selectedStage}
                onValueChange={(value: StageType) => {
                  setSelectedStage(value)
                  setCurrentPage(0)
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue
                    placeholder={t('verification.filters.selectStage')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    {t('verification.stages.all')}
                  </SelectItem>
                  <SelectItem value="DOCUMENT_REVIEW">
                    {t('verification.stages.documentReview')}
                  </SelectItem>
                  <SelectItem value="COMPLETED">
                    {t('verification.stages.completed')}
                  </SelectItem>
                  <SelectItem value="REJECTED">
                    {t('verification.stages.rejected')}
                  </SelectItem>
                  <SelectItem value="REVISION">
                    {t('verification.stages.revision')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-orange-600" />
            </div>
          ) : filteredProcesses.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {t('verification.empty.title')}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('verification.empty.description')}
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>{t('verification.table.profileId')}</TableHead>
                      <TableHead>{t('verification.table.stage')}</TableHead>

                      <TableHead>{t('verification.table.startDate')}</TableHead>
                      <TableHead>
                        {t('verification.table.estimatedCompletion')}
                      </TableHead>
                      <TableHead className="text-right">
                        {t('verification.table.actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProcesses.map(process => (
                      <TableRow
                        key={process.processId}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() =>
                          navigate(
                            `/dashboard/verification/${process.processId}`
                          )
                        }
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="">{process.processId}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="font-medium">
                                # {process.profileId}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStageBadge(process.currentStage)}
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3 text-gray-400" />
                            {format(new Date(process.startedAt), 'dd/MM/yyyy', {
                              locale: vi,
                            })}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3 text-gray-400" />
                            {format(
                              new Date(process.estimatedCompletionDate),
                              'dd/MM/yyyy',
                              { locale: vi }
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={e => {
                              e.stopPropagation()
                              navigate(
                                `/dashboard/verification/${process.processId}`
                              )
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            {t('verification.table.viewDetails')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  {/* Left: Page Size Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {t('verification.pagination.recordsPerPage')}
                    </span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={value => {
                        setPageSize(Number(value))
                        setCurrentPage(0)
                      }}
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
                            currentPage >= totalPages - 1
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  {/* Right: Info Text */}
                  <div className="text-sm text-muted-foreground">
                    {t('verification.pagination.showing')}{' '}
                    <strong>{currentPage * pageSize + 1}</strong>{' '}
                    {t('verification.pagination.to')}{' '}
                    <strong>
                      {Math.min((currentPage + 1) * pageSize, totalElements)}
                    </strong>{' '}
                    {t('verification.pagination.of')}{' '}
                    <strong>{totalElements}</strong>{' '}
                    {t('verification.pagination.results')}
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
