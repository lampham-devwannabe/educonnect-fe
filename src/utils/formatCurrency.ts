/**
 * Format a number to currency string with thousand separators
 * @param amount - The amount to format
 * @param separator - The separator to use (default: '.')
 * @returns Formatted currency string
 * @example
 * formatCurrency(1000000) // "1.000.000"
 * formatCurrency(50000) // "50.000"
 */
export function formatCurrency(
  amount: number | string,
  separator: string = '.'
): string {
  // Convert to number if string
  const num = typeof amount === 'string' ? parseFloat(amount) : amount

  // Handle invalid numbers
  if (isNaN(num)) {
    return '0'
  }

  // Convert to string and split by decimal point
  const parts = num.toString().split('.')

  // Add thousand separators to the integer part
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator)

  // Join back with decimal point if exists
  return parts.join('.')
}

/**
 * Format a number to Vietnamese currency (VND)
 * @param amount - The amount to format
 * @returns Formatted currency string with đ suffix
 * @example
 * formatVND(1000000) // "1.000.000 đ"
 */
export function formatVND(amount: number | string): string {
  return `${formatCurrency(amount)} đ`
}
