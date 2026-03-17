import * as React from 'react'
import { cn } from '@/lib/utils'

export interface NumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'onChange' | 'value'
  > {
  value?: number | null
  onChange?: (value: number | undefined) => void
  allowEmpty?: boolean
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    { className, value, onChange, allowEmpty = true, onBlur, ...props },
    ref
  ) => {
    const [inputValue, setInputValue] = React.useState<string>(() => {
      if (value === null || value === undefined) return ''
      return String(value)
    })

    // Sync với value từ bên ngoài
    React.useEffect(() => {
      if (value === null || value === undefined) {
        setInputValue('')
      } else if (String(value) !== inputValue) {
        setInputValue(String(value))
      }
    }, [value, inputValue])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value
      setInputValue(newValue)

      // Nếu rỗng và cho phép empty
      if (newValue === '' && allowEmpty) {
        onChange?.(undefined)
        return
      }

      // Parse thành number
      const numValue = parseFloat(newValue)
      if (!isNaN(numValue)) {
        onChange?.(numValue)
      }
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Khi blur, nếu value rỗng thì giữ nguyên undefined
      if (inputValue === '' && allowEmpty) {
        onChange?.(undefined)
      }
      onBlur?.(e)
    }

    return (
      <input
        type="text"
        inputMode="numeric"
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={e => {
          // Chỉ cho phép: số, dấu chấm, dấu trừ, backspace, delete, arrow keys
          if (
            !/^[0-9.]$/.test(e.key) &&
            e.key !== 'Backspace' &&
            e.key !== 'Delete' &&
            e.key !== 'ArrowLeft' &&
            e.key !== 'ArrowRight' &&
            e.key !== 'Tab' &&
            e.key !== '-' &&
            !e.ctrlKey &&
            !e.metaKey
          ) {
            e.preventDefault()
          }
        }}
        {...props}
      />
    )
  }
)

NumberInput.displayName = 'NumberInput'

export { NumberInput }
