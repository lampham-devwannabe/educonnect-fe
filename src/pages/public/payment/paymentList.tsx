import { useEffect, useState } from 'react'
import { getPaymentsList } from '@/services/api/paymentApi'
import type { PaginatedResponse } from '@/models/paging'
import type { PaymentListResponse } from '@/models/payment'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import PaymentFilter, { type PaymentFilterState } from './paymentFilter'

const PaymentListPage = () => {
  const { t } = useTranslation()
  const [payments, setPayments] =
    useState<PaginatedResponse<PaymentListResponse> | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter states - separate draft and applied
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [maxAmount, setMaxAmount] = useState<string>('')

  // Applied filters - these trigger API calls
  const [appliedFilters, setAppliedFilters] = useState<PaymentFilterState>({
    statusFilter: 'ALL',
    maxAmount: '',
  })

  const handleFilterChange = (newFilters: Partial<PaymentFilterState>) => {
    if (newFilters.statusFilter !== undefined)
      setStatusFilter(newFilters.statusFilter)
    if (newFilters.maxAmount !== undefined) setMaxAmount(newFilters.maxAmount)
    setCurrentPage(0)
  }

  const pageSize = 5

  useEffect(() => {
    const fetchPayments = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Prepare API parameters from appliedFilters, not current draft filters
        const amount = appliedFilters.maxAmount
          ? parseFloat(appliedFilters.maxAmount)
          : undefined
        const status =
          appliedFilters.statusFilter !== 'ALL'
            ? (appliedFilters.statusFilter as
                | 'PENDING'
                | 'PROCESSING'
                | 'PAID'
                | 'CANCELLED'
                | 'FAILED')
            : undefined

        const data = await getPaymentsList(
          currentPage,
          pageSize,
          amount,
          status
        )
        setPayments(data)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : t('paymentList.errorLoading')
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchPayments()
  }, [currentPage, appliedFilters, t])

  const handlePageChange = (page: number) => {
    if (page < 0 || (payments && page >= payments.totalPages)) {
      return
    }
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getStatusBadge = (status: PaymentListResponse['status']) => {
    const statusConfig = {
      PENDING: {
        label: t('paymentList.status.pending'),
        variant: 'yellow' as const,
      },
      PROCESSING: {
        label: t('paymentList.status.processing'),
        variant: 'orange' as const,
      },
      PAID: { label: t('paymentList.status.paid'), variant: 'green' as const },
      CANCELLED: {
        label: t('paymentList.status.cancelled'),
        variant: 'gray' as const,
      },
      FAILED: {
        label: t('paymentList.status.failed'),
        variant: 'red' as const,
      },
    }

    const config = statusConfig[status]
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const handleClearFilters = () => {
    setStatusFilter('ALL')
    setMaxAmount('')
    setAppliedFilters({
      statusFilter: 'ALL',
      maxAmount: '',
    })
    setCurrentPage(0)
  }

  const handleApplyFilters = () => {
    setAppliedFilters({
      statusFilter,
      maxAmount,
    })
    setCurrentPage(0)
  }

  // Create filter state object
  const filterState: PaymentFilterState = {
    statusFilter,
    maxAmount,
  }

  const renderPaginationItems = () => {
    if (!payments) return null

    const { totalPages, number } = payments
    const items = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 0; i < totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              isActive={i === number}
              onClick={() => handlePageChange(i)}
              className="cursor-pointer"
            >
              {i + 1}
            </PaginationLink>
          </PaginationItem>
        )
      }
    } else {
      items.push(
        <PaginationItem key={0}>
          <PaginationLink
            isActive={0 === number}
            onClick={() => handlePageChange(0)}
            className="cursor-pointer"
          >
            1
          </PaginationLink>
        </PaginationItem>
      )

      if (number > 2) {
        items.push(
          <PaginationItem key="ellipsis-start">
            <PaginationEllipsis />
          </PaginationItem>
        )
      }

      const start = Math.max(1, number - 1)
      const end = Math.min(totalPages - 2, number + 1)

      for (let i = start; i <= end; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              isActive={i === number}
              onClick={() => handlePageChange(i)}
              className="cursor-pointer"
            >
              {i + 1}
            </PaginationLink>
          </PaginationItem>
        )
      }

      if (number < totalPages - 3) {
        items.push(
          <PaginationItem key="ellipsis-end">
            <PaginationEllipsis />
          </PaginationItem>
        )
      }

      items.push(
        <PaginationItem key={totalPages - 1}>
          <PaginationLink
            isActive={totalPages - 1 === number}
            onClick={() => handlePageChange(totalPages - 1)}
            className="cursor-pointer"
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      )
    }

    return items
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-6 h-10 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          <Skeleton className="h-96 w-full" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-center text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!payments) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold">{t('paymentList.title')}</h1>
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              {t('paymentList.noTransactions')}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{t('paymentList.title')}</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        {/* Sticky Filter Sidebar - Left Side */}
        <div className="lg:sticky lg:top-4 lg:h-fit">
          <Card>
            <CardHeader className="pb-4">
              <PaymentFilter
                filters={filterState}
                onFilterChange={handleFilterChange}
                onApplyFilters={handleApplyFilters}
                onResetFilters={handleClearFilters}
                totalFiltered={payments.content.length}
                totalElements={payments.totalElements}
              />
            </CardHeader>
          </Card>
        </div>

        {/* Main Content - Payment Cards - Right Side */}
        <div className="space-y-3">
          {!payments.content || payments.content.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground">
                  {t('paymentList.noMatchingTransactions')}
                </p>
              </CardContent>
            </Card>
          ) : (
            payments.content.map(payment => (
              <Card
                key={payment.id}
                className="transition-shadow hover:shadow-md"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">
                        {t('paymentList.transaction', {
                          id: payment.transactionId,
                        })}
                      </CardTitle>
                    </div>
                    {getStatusBadge(payment.status)}
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {t('paymentList.amount')}
                      </p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(payment.amount)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        {t('paymentList.paymentDate')}
                      </p>
                      <p className="text-sm font-medium">
                        {format(
                          new Date(payment.paymentDate),
                          'dd/MM/yyyy HH:mm'
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}

          {/* Pagination */}
          {payments.totalPages > 1 && (
            <Pagination className="mt-6">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => handlePageChange(currentPage - 1)}
                    className={
                      payments.first
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>

                {renderPaginationItems()}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => handlePageChange(currentPage + 1)}
                    className={
                      payments.last
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      </div>
    </div>
  )
}

export default PaymentListPage
