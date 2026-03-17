import React from 'react'
import { cn } from '@/lib/utils'

type NotificationVariant = 'success' | 'error' | 'warning' | 'info'

interface NotificationBannerProps {
  variant?: NotificationVariant
  title: string
  className?: string
}

const variantStyles = {
  success: {
    container: 'from-green-50 to-emerald-50 border-green-300',
    icon: 'bg-green-500',
    text: 'text-green-900',
    decorCircle1: 'bg-green-200',
    decorCircle2: 'bg-green-300',
  },
  error: {
    container: 'from-red-50 to-rose-50 border-red-300',
    icon: 'bg-red-500',
    text: 'text-red-900',
    decorCircle1: 'bg-red-200',
    decorCircle2: 'bg-red-300',
  },
  warning: {
    container: 'from-yellow-50 to-amber-50 border-yellow-300',
    icon: 'bg-yellow-500',
    text: 'text-yellow-900',
    decorCircle1: 'bg-yellow-200',
    decorCircle2: 'bg-yellow-300',
  },
  info: {
    container: 'from-blue-50 to-sky-50 border-blue-300',
    icon: 'bg-blue-500',
    text: 'text-blue-900',
    decorCircle1: 'bg-blue-200',
    decorCircle2: 'bg-blue-300',
  },
}

const variantIcons = {
  success: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={3}
      d="M5 13l4 4L19 7"
    />
  ),
  error: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={3}
      d="M6 18L18 6M6 6l12 12"
    />
  ),
  warning: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={3}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  ),
  info: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={3}
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  ),
}

const NotificationBanner: React.FC<NotificationBannerProps> = ({
  variant = 'success',
  title,
  className,
}) => {
  const styles = variantStyles[variant]
  const icon = variantIcons[variant]

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg bg-gradient-to-br border-2 p-4',
        styles.container,
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          <div
            className={cn(
              'w-5 h-5 rounded-full flex items-center justify-center',
              styles.icon
            )}
          >
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {icon}
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <h4 className={cn('text-base font-bold', styles.text)}>{title}</h4>
        </div>
      </div>
      <div
        className={cn(
          'absolute -right-3 -bottom-3 w-16 h-16 rounded-full opacity-20',
          styles.decorCircle1
        )}
      ></div>
      <div
        className={cn(
          'absolute -right-6 -top-6 w-20 h-20 rounded-full opacity-10',
          styles.decorCircle2
        )}
      ></div>
    </div>
  )
}

export default NotificationBanner
