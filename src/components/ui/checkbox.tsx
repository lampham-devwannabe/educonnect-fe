import React from 'react'
import { cn } from '@/lib/utils'

interface CustomCheckboxProps {
  id?: string
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

const Checkbox = React.forwardRef<HTMLInputElement, CustomCheckboxProps>(
  (
    { id, checked = false, onCheckedChange, disabled = false, className },
    ref
  ) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onCheckedChange) {
        onCheckedChange(e.target.checked)
      }
    }

    return (
      <div className="relative inline-flex items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only peer"
        />
        <div
          className={cn(
            'h-4 w-4 shrink-0 rounded-sm border-2 border-primary bg-white cursor-pointer transition-all',
            'peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2',
            'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
            'flex items-center justify-center',
            className
          )}
          onClick={() => {
            if (!disabled && onCheckedChange) {
              onCheckedChange(!checked)
            }
          }}
        >
          {checked && <div className="h-2 w-2 rounded-full bg-black" />}
        </div>
      </div>
    )
  }
)

Checkbox.displayName = 'Checkbox'

export { Checkbox }
