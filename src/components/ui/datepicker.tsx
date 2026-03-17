import * as React from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Calendar as CalendarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DatePickerProps {
  value?: Date
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  minDate?: Date
  maxDate?: Date
  disabledDates?: Date[]
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Chọn ngày',
  disabled = false,
  className,
  minDate,
  maxDate,
  disabledDates,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  const handleSelect = (date: Date | undefined) => {
    onChange?.(date)
    setOpen(false)
  }

  const isDateDisabled = (date: Date) => {
    // Check if before minDate
    if (minDate) {
      const min = new Date(minDate)
      min.setHours(0, 0, 0, 0)
      const checkDate = new Date(date)
      checkDate.setHours(0, 0, 0, 0)
      if (checkDate < min) return true
    }

    // Check if after maxDate
    if (maxDate) {
      const max = new Date(maxDate)
      max.setHours(0, 0, 0, 0)
      const checkDate = new Date(date)
      checkDate.setHours(0, 0, 0, 0)
      if (checkDate > max) return true
    }

    // Check if in disabledDates array
    if (disabledDates) {
      return disabledDates.some(disabledDate => {
        const disabled = new Date(disabledDate)
        disabled.setHours(0, 0, 0, 0)
        const check = new Date(date)
        check.setHours(0, 0, 0, 0)
        return disabled.getTime() === check.getTime()
      })
    }

    return false
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          className={cn(
            'w-full justify-start text-left font-normal',
            !value && 'text-muted-foreground',
            className
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? (
            format(value, 'dd/MM/yyyy', { locale: vi })
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={handleSelect}
          disabled={isDateDisabled}
          defaultMonth={value || new Date()}
          today={new Date()}
          modifiers={{
            today: new Date(),
          }}
          modifiersClassNames={{
            today: 'bg-accent text-accent-foreground font-bold',
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

// Date Range Picker Component
interface DateRangePickerProps {
  startDate?: Date
  endDate?: Date
  onStartDateChange?: (date: Date | undefined) => void
  onEndDateChange?: (date: Date | undefined) => void
  startPlaceholder?: string
  endPlaceholder?: string
  disabled?: boolean
  className?: string
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  startPlaceholder = 'Ngày bắt đầu',
  endPlaceholder = 'Ngày kết thúc',
  disabled = false,
  className,
}: DateRangePickerProps) {
  return (
    <div className={cn('flex flex-col sm:flex-row gap-3 sm:gap-4', className)}>
      <div className="flex-1 space-y-2">
        <DatePicker
          value={startDate}
          onChange={onStartDateChange}
          placeholder={startPlaceholder}
          disabled={disabled}
          maxDate={endDate}
        />
      </div>
      <div className="flex-1 space-y-2">
        <DatePicker
          value={endDate}
          onChange={onEndDateChange}
          placeholder={endPlaceholder}
          disabled={disabled}
          minDate={startDate}
        />
      </div>
    </div>
  )
}
