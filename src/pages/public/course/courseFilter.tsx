import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Search } from 'lucide-react'

import { useTranslation } from 'react-i18next'

// Filter State Interface
export interface CourseFilterState {
  courseName: string
  tutorName: string
  minPrice: string
  maxPrice: string
  sortBy: string
  sortDirection: 'asc' | 'desc'
}

// Props Interface
interface CourseFilterProps {
  filters: CourseFilterState
  onSearch: (newFilters: CourseFilterState) => void
  onResetFilters: () => void
}

export default function CourseFilter({
  filters,
  onSearch,
  onResetFilters,
}: CourseFilterProps) {
  const { t } = useTranslation()

  // Local state for filter inputs
  const [localFilters, setLocalFilters] = useState<CourseFilterState>(filters)

  const handleLocalChange = (changes: Partial<CourseFilterState>) => {
    setLocalFilters(prev => ({ ...prev, ...changes }))
  }

  const handleSearch = () => {
    onSearch(localFilters)
  }

  const handleReset = () => {
    const resetFilters: CourseFilterState = {
      courseName: '',
      tutorName: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'id',
      sortDirection: 'desc',
    }
    setLocalFilters(resetFilters)
    onResetFilters()
  }

  return (
    <div className="space-y-6">
      {/* Course Name Search */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          {t('public.course.filter.courseName')}
        </h3>
        <Input
          placeholder={t('public.course.filter.courseNamePlaceholder')}
          value={localFilters.courseName}
          onChange={e => handleLocalChange({ courseName: e.target.value })}
          className="h-10"
        />
      </div>

      <Separator />

      {/* Tutor Name Search */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          {t('public.course.filter.tutorName')}
        </h3>
        <Input
          placeholder={t('public.course.filter.tutorNamePlaceholder')}
          value={localFilters.tutorName}
          onChange={e => handleLocalChange({ tutorName: e.target.value })}
          className="h-10"
        />
      </div>

      <Separator />

      {/* Min Price Filter */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          {t('public.course.filter.minPrice')}
        </h3>
        <Input
          type="number"
          placeholder={t('public.course.filter.minPricePlaceholder')}
          value={localFilters.minPrice}
          onChange={e => handleLocalChange({ minPrice: e.target.value })}
          className="h-10"
          min="0"
        />
      </div>

      <Separator />

      {/* Max Price Filter */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          {t('public.course.filter.maxPrice')}
        </h3>
        <Input
          type="number"
          placeholder={t('public.course.filter.maxPricePlaceholder')}
          value={localFilters.maxPrice}
          onChange={e => handleLocalChange({ maxPrice: e.target.value })}
          className="h-10"
          min="0"
        />
      </div>

      <Separator />

      {/* Sort By */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          {t('public.course.filter.sortBy')}
        </h3>
        <Select
          value={localFilters.sortBy}
          onValueChange={value => handleLocalChange({ sortBy: value })}
        >
          <SelectTrigger className="h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="id">
              {t('public.course.filter.sortOptions.default')}
            </SelectItem>
            <SelectItem value="name">
              {t('public.course.filter.sortOptions.name')}
            </SelectItem>
            <SelectItem value="price">
              {t('public.course.filter.sortOptions.price')}
            </SelectItem>
            <SelectItem value="createdAt">
              {t('public.course.filter.sortOptions.createdAt')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Sort Direction */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          {t('public.course.filter.sortDirection')}
        </h3>
        <Select
          value={localFilters.sortDirection}
          onValueChange={value =>
            handleLocalChange({ sortDirection: value as 'asc' | 'desc' })
          }
        >
          <SelectTrigger className="h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="asc">
              {t('public.course.filter.sortDirectionOptions.asc')}
            </SelectItem>
            <SelectItem value="desc">
              {t('public.course.filter.sortDirectionOptions.desc')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Search Button */}
      <Button
        className="w-full bg-[#614BD4] hover:bg-[#6750db] text-white"
        onClick={handleSearch}
      >
        <Search className="h-4 w-4 mr-2" />
        {t('public.course.filter.searchButton')}
      </Button>

      <Button variant="outline" className="w-full" onClick={handleReset}>
        {t('public.course.filter.resetButton')}
      </Button>
    </div>
  )
}
