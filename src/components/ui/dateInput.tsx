import React from 'react'
import { Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DateInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'onChange' | 'value'
  > {
  value?: string | Date
  onChange?: (date: string) => void
  label?: string
  error?: string
  showIcon?: boolean
}

const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  (
    {
      value,
      onChange,
      label,
      error,
      className,
      disabled = false,
      required = false,
      showIcon = true,
      ...props
    },
    ref
  ) => {
    // Convert Date to string format (YYYY-MM-DD) if needed
    const formatValue = (val?: string | Date): string => {
      if (!val) return ''
      if (typeof val === 'string') return val
      // Convert Date object to YYYY-MM-DD format
      const year = val.getFullYear()
      const month = String(val.getMonth() + 1).padStart(2, '0')
      const day = String(val.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.value)
    }

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium text-foreground">
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          {/* Calendar Icon */}
          {showIcon && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
          )}

          {/* Date Input */}
          <input
            ref={ref}
            type="date"
            value={formatValue(value)}
            onChange={handleChange}
            disabled={disabled}
            className={cn(
              'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background',
              'file:border-0 file:bg-transparent file:text-sm file:font-medium',
              'placeholder:text-muted-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              'disabled:cursor-not-allowed disabled:opacity-50',
              showIcon && 'pl-10',
              error && 'border-destructive focus-visible:ring-destructive',
              className
            )}
            {...props}
          />
        </div>

        {/* Error Message */}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    )
  }
)

DateInput.displayName = 'DateInput'

export { DateInput }
