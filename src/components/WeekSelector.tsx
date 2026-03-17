import { useState, useEffect } from 'react'
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns'

import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTranslation } from 'react-i18next'

interface WeekSelectorProps {
  currentWeek: Date
  onWeekChange: (week: Date) => void
  disabled?: boolean
  showLabel?: boolean
  className?: string
  minWeek?: Date // Minimum week that can be selected (weeks before this will be hidden)
}

export default function WeekSelector({
  currentWeek,
  onWeekChange,
  disabled = false,
  showLabel = true,
  className = '',
  minWeek,
}: WeekSelectorProps) {
  const { t, i18n } = useTranslation()
  const [weekOptions, setWeekOptions] = useState<
    { value: string; label: string }[]
  >([])

  // Generate week options: current week + weeks before + weeks after
  useEffect(() => {
    const today = new Date()
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 })
    const minWeekStart = minWeek ? startOfWeek(minWeek, { weekStartsOn: 1 }) : null

    // Generate weeks
    const weeks = []
    for (let i = -30; i <= 30; i++) {
      const weekStart = addWeeks(currentWeekStart, i)
      // Skip weeks before minWeek if specified
      if (minWeekStart && weekStart < minWeekStart) continue
      weeks.push(weekStart)
    }

    const options = weeks.map(weekStart => {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
      return {
        value: format(weekStart, 'yyyy-MM-dd'),
        label: `${format(weekStart, 'dd/MM')} - ${format(weekEnd, 'dd/MM/yyyy')}`,
      }
    })

    setWeekOptions(options)
  }, [t, i18n.language, minWeek])

  // Navigate to previous week
  const handlePreviousWeek = () => {
    onWeekChange(subWeeks(currentWeek, 1))
  }

  // Navigate to next week
  const handleNextWeek = () => {
    onWeekChange(addWeeks(currentWeek, 1))
  }

  // Navigate to current week
  const handleCurrentWeek = () => {
    onWeekChange(startOfWeek(new Date(), { weekStartsOn: 1 }))
  }

  // Check if current week is the last week
  const isLastWeek = () => {
    const today = new Date()
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 })
    const lastWeek = addWeeks(currentWeekStart, 30)
    const currentWeekFormatted = format(currentWeek, 'yyyy-MM-dd')
    const lastWeekFormatted = format(lastWeek, 'yyyy-MM-dd')
    return currentWeekFormatted === lastWeekFormatted
  }

  // Check if current week is the first week (or minWeek)
  const isFirstWeek = () => {
    // If minWeek is specified, use it as the boundary
    if (minWeek) {
      const minWeekStart = startOfWeek(minWeek, { weekStartsOn: 1 })
      const currentWeekFormatted = format(currentWeek, 'yyyy-MM-dd')
      const minWeekFormatted = format(minWeekStart, 'yyyy-MM-dd')
      return currentWeekFormatted === minWeekFormatted || currentWeek < minWeekStart
    }
    
    const today = new Date()
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 })
    const firstWeek = subWeeks(currentWeekStart, 30)
    const currentWeekFormatted = format(currentWeek, 'yyyy-MM-dd')
    const firstWeekFormatted = format(firstWeek, 'yyyy-MM-dd')
    return currentWeekFormatted === firstWeekFormatted
  }

  // Handle week change from dropdown
  const handleSelectChange = (value: string) => {
    const selectedDate = new Date(value)
    onWeekChange(selectedDate)
  }

  return (
    <div className={className}>
      {showLabel && (
        <Label className="text-sm mb-2 block">
          {t('weekSelector.selectWeek')}
        </Label>
      )}

      <div className="flex items-center justify-between gap-3">
        {/* Navigation buttons */}
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePreviousWeek}
            disabled={disabled || isFirstWeek()}
            className="h-9 text-xs sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4 sm:mr-1" />
            <span className="hidden sm:inline">
              {t('weekSelector.previousWeek')}
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCurrentWeek}
            disabled={disabled}
            className="h-9 text-xs sm:text-sm whitespace-nowrap"
          >
            {t('weekSelector.currentWeek')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextWeek}
            disabled={disabled || isLastWeek()}
            className="h-9 text-xs sm:text-sm"
          >
            <span className="hidden sm:inline">
              {t('weekSelector.nextWeek')}
            </span>
            <ChevronRight className="h-4 w-4 sm:ml-1" />
          </Button>
        </div>

        {/* Week dropdown */}
        <div className="w-auto">
          <Select
            value={format(currentWeek, 'yyyy-MM-dd')}
            onValueChange={handleSelectChange}
            disabled={disabled}
          >
            <SelectTrigger className="h-9 w-[280px]">
              <SelectValue placeholder={t('weekSelector.selectWeek')} />
            </SelectTrigger>
            <SelectContent>
              {weekOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Display current week range - optional, remove if not needed */}
      {/* <div className="text-center mt-3">
        <div className="text-sm sm:text-base font-medium">
          {format(startOfWeek(currentWeek, { weekStartsOn: 1 }), 'dd/MM/yyyy', { locale: vi })} -{' '}
          {format(endOfWeek(currentWeek, { weekStartsOn: 1 }), 'dd/MM/yyyy', { locale: vi })}
        </div>
      </div> */}
    </div>
  )
}
