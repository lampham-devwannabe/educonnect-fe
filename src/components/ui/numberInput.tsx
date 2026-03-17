import { useState, useEffect, forwardRef } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface NumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'onChange' | 'value'
  > {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  defaultValue?: number
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    { value, onChange, min = 0, max, defaultValue = 1, className, ...props },
    ref
  ) => {
    const [inputValue, setInputValue] = useState(value.toString())

    // Sync with external value changes
    useEffect(() => {
      setInputValue(value.toString())
    }, [value])

    const handleBlur = () => {
      const parsed = parseInt(inputValue)
      let validValue = defaultValue

      if (!isNaN(parsed)) {
        validValue = parsed

        // Apply min constraint
        if (min !== undefined && validValue < min) {
          validValue = min
        }

        // Apply max constraint
        if (max !== undefined && validValue > max) {
          validValue = max
        }
      }

      setInputValue(validValue.toString())
      onChange(validValue)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.currentTarget.blur() // Trigger blur to validate and set value
      }
    }

    return (
      <Input
        ref={ref}
        type="number"
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(className)}
        min={min}
        max={max}
        {...props}
      />
    )
  }
)

NumberInput.displayName = 'NumberInput'
