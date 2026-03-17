import { useEffect, useState } from 'react'

export const useDebounce = <T>(value: T, delay: number = 500): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    // Set timeout để update giá trị sau khoảng thời gian delay
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // Cleanup: clear timeout nếu value thay đổi trước khi timer kết thúc
    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}
