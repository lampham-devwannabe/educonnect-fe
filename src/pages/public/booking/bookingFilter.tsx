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
import { Badge } from '@/components/ui/badge'
import { Filter, X, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PaginatedResponse } from '@/models/pagination'
import type { StudentBookingListResponse } from '@/models/booking'
import { useState } from 'react'

const ALL_FILTER_VALUE = 'ALL' as const

// Filter State Interface
export interface BookingFilterState {
  amount: string
  groupType: 'INDIVIDUAL' | 'GROUP' | typeof ALL_FILTER_VALUE
  bookingStatus:
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'PAID'
    | typeof ALL_FILTER_VALUE
  courseType: 'ONLINE' | 'SELF_PACED' | typeof ALL_FILTER_VALUE
}

// Props Interface
interface BookingFilterProps {
  filters: BookingFilterState
  onSearch: (newFilters: BookingFilterState) => void
  onResetFilters: () => void
  bookings: PaginatedResponse<StudentBookingListResponse> | null
}

export default function BookingFilter({
  filters,
  onSearch,
  onResetFilters,
  bookings,
}: BookingFilterProps) {
  const { t } = useTranslation()

  // Local filter state
  const [localFilters, setLocalFilters] = useState<BookingFilterState>(filters)

  const handleLocalChange = (changes: Partial<BookingFilterState>) => {
    setLocalFilters(prev => ({ ...prev, ...changes }))
  }

  const handleSearch = () => {
    onSearch(localFilters)
  }

  const handleReset = () => {
    const resetFilters: BookingFilterState = {
      amount: '',
      groupType: ALL_FILTER_VALUE,
      bookingStatus: ALL_FILTER_VALUE,
      courseType: ALL_FILTER_VALUE,
    }
    setLocalFilters(resetFilters)
    onResetFilters()
  }

  const hasActiveFilters =
    localFilters.amount ||
    localFilters.groupType !== ALL_FILTER_VALUE ||
    localFilters.bookingStatus !== ALL_FILTER_VALUE ||
    localFilters.courseType !== ALL_FILTER_VALUE

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-[--primary]" />
          <h2 className="font-bold text-lg text-gray-900">
            {t('bookedCourses.filters')}
          </h2>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 -mr-2"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Amount Filter */}
      <div className="space-y-2">
        <Label
          htmlFor="amount-filter"
          className="text-sm font-semibold text-gray-900"
        >
          {t('bookedCourses.maxAmount')}
        </Label>
        <Input
          id="amount-filter"
          type="number"
          placeholder={t('bookedCourses.maxAmountPlaceholder')}
          value={localFilters.amount}
          onChange={e => handleLocalChange({ amount: e.target.value })}
          className="h-10"
          min="0"
        />
      </div>

      {/* Group Type Filter */}
      <div className="space-y-2">
        <Label
          htmlFor="group-type-filter"
          className="text-sm font-semibold text-gray-900"
        >
          {t('profilePage.groupType')}
        </Label>
        <Select
          value={localFilters.groupType}
          onValueChange={(
            value: 'INDIVIDUAL' | 'GROUP' | typeof ALL_FILTER_VALUE
          ) => handleLocalChange({ groupType: value })}
        >
          <SelectTrigger id="group-type-filter" className="h-10">
            <SelectValue placeholder={t('bookedCourses.selectGroupType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FILTER_VALUE}>
              {t('bookedCourses.all')}
            </SelectItem>
            <SelectItem value="INDIVIDUAL">
              {t('profilePage.individual')}
            </SelectItem>
            <SelectItem value="GROUP">{t('profilePage.group')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Booking Status Filter */}
      <div className="space-y-2">
        <Label
          htmlFor="booking-status-filter"
          className="text-sm font-semibold text-gray-900"
        >
          {t('bookedCourses.bookingStatus')}
        </Label>
        <Select
          value={localFilters.bookingStatus}
          onValueChange={(
            value:
              | 'PENDING'
              | 'APPROVED'
              | 'REJECTED'
              | 'PAID'
              | typeof ALL_FILTER_VALUE
          ) => handleLocalChange({ bookingStatus: value })}
        >
          <SelectTrigger id="booking-status-filter" className="h-10">
            <SelectValue placeholder={t('bookedCourses.selectStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FILTER_VALUE}>
              {t('bookedCourses.all')}
            </SelectItem>
            <SelectItem value="PENDING">
              {t('bookedCourses.pending')}
            </SelectItem>
            <SelectItem value="APPROVED">
              {t('bookedCourses.approved')}
            </SelectItem>
            <SelectItem value="REJECTED">
              {t('bookedCourses.rejected')}
            </SelectItem>
            <SelectItem value="PAID">{t('bookedCourses.paid')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Course Type Filter */}
      <div className="space-y-2">
        <Label
          htmlFor="course-type-filter"
          className="text-sm font-semibold text-gray-900"
        >
          {t('bookedCourses.courseType')}
        </Label>
        <Select
          value={localFilters.courseType}
          onValueChange={(
            value: 'ONLINE' | 'SELF_PACED' | typeof ALL_FILTER_VALUE
          ) => handleLocalChange({ courseType: value })}
        >
          <SelectTrigger id="course-type-filter" className="h-10">
            <SelectValue placeholder={t('bookedCourses.selectCourseType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FILTER_VALUE}>
              {t('bookedCourses.all')}
            </SelectItem>
            <SelectItem value="ONLINE">{t('bookedCourses.online')}</SelectItem>
            <SelectItem value="SELF_PACED">
              {t('bookedCourses.selfPaced')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Search Button */}
      <Button
        onClick={handleSearch}
        className="w-full bg-[#614BD4] hover:bg-[#6750db] text-white"
      >
        <Search className="h-4 w-4 mr-2" />
        {t('public.course.filter.searchButton')}
      </Button>

      {/* Clear All Button */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={handleReset}
          className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-300"
        >
          <X className="h-4 w-4 mr-2" />
          {t('bookedCourses.clearAllFilters')}
        </Button>
      )}

      {/* Stats Summary */}
      {bookings && (
        <div className="rounded-md bg-muted p-3 space-y-2">
          <p className="text-xs text-muted-foreground">
            {t('common.showing')} {bookings.content.length} /{' '}
            {bookings.totalElements} {t('common.bookings')}
          </p>
          {bookings.content.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <Badge variant="outline" className="text-xs">
                {
                  bookings.content.filter(b => b.bookingStatus === 'APPROVED')
                    .length
                }{' '}
                {t('bookedCourses.approved')}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {bookings.content.filter(b => b.hasPaid).length}{' '}
                {t('bookedCourses.paid')}
              </Badge>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
