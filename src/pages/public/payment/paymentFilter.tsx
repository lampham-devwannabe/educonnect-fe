import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Filter, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

// Filter State Interface
export interface PaymentFilterState {
  statusFilter: string
  maxAmount: string
}

// Props Interface
interface PaymentFilterProps {
  filters: PaymentFilterState
  onFilterChange: (newFilters: Partial<PaymentFilterState>) => void
  onApplyFilters: () => void
  onResetFilters: () => void
  totalFiltered: number
  totalElements: number
}

export default function PaymentFilter({
  filters,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  totalFiltered,
  totalElements,
}: PaymentFilterProps) {
  const { t } = useTranslation()

  const hasActiveFilters =
    filters.statusFilter !== 'ALL' || filters.maxAmount !== ''

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <h2 className="text-base font-semibold">
            {t('paymentList.filters.title')}
          </h2>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-8 px-2 text-xs"
          >
            <X className="mr-1 h-3 w-3" />
            {t('paymentList.filters.clearAll')}
          </Button>
        )}
      </div>

      {/* Status Filter */}
      <div className="space-y-2">
        <Label htmlFor="status-filter" className="text-sm">
          {t('paymentList.filters.status')}
        </Label>
        <Select
          value={filters.statusFilter}
          onValueChange={value => onFilterChange({ statusFilter: value })}
        >
          <SelectTrigger id="status-filter">
            <SelectValue placeholder={t('paymentList.filters.selectStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t('paymentList.filters.all')}</SelectItem>
            <SelectItem value="PENDING">
              {t('paymentList.status.pending')}
            </SelectItem>
            <SelectItem value="PROCESSING">
              {t('paymentList.status.processing')}
            </SelectItem>
            <SelectItem value="PAID">{t('paymentList.status.paid')}</SelectItem>
            <SelectItem value="CANCELLED">
              {t('paymentList.status.cancelled')}
            </SelectItem>
            <SelectItem value="FAILED">
              {t('paymentList.status.failed')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Amount Filter - Only Max Amount */}
      <div className="space-y-2">
        <Label htmlFor="max-amount-filter" className="text-sm">
          {t('paymentList.filters.maxAmount')}
        </Label>
        <Input
          id="max-amount-filter"
          type="number"
          placeholder={t('paymentList.filters.maxAmount')}
          value={filters.maxAmount}
          onChange={e => onFilterChange({ maxAmount: e.target.value })}
          className="h-9"
        />
      </div>

      {/* Apply Filters Button */}
      <Button onClick={onApplyFilters} className="w-full">
        Tìm kiếm
      </Button>

      {/* Summary */}
      <div className="rounded-md bg-muted p-3">
        <p className="text-xs text-muted-foreground">
          {t('paymentList.filters.showing', {
            filtered: totalFiltered,
            total: totalElements,
          })}
        </p>
      </div>
    </div>
  )
}
