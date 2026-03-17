import React from 'react'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { cn } from '../../lib/utils'
import { buttonVariants } from './button'

// ---- Pagination Root ----
const Pagination = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn(
      'mx-auto flex w-full justify-center lg:justify-center',
      className
    )}
    {...props}
  />
)
Pagination.displayName = 'Pagination'

// ---- Content ----
const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn('flex flex-row items-center gap-1', className)}
    {...props}
  />
))
PaginationContent.displayName = 'PaginationContent'

// ---- Item ----
const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn('', className)} {...props} />
))
PaginationItem.displayName = 'PaginationItem'

// ---- Link ----
interface PaginationLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  isActive?: boolean
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

const PaginationLink = ({
  className,
  isActive,
  size = 'icon',
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? 'page' : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? 'outline' : 'ghost',
        size,
      }),
      className
    )}
    {...props}
  />
)
PaginationLink.displayName = 'PaginationLink'

// ---- Previous ----
const PaginationPrevious = ({
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const { t } = useTranslation()
  return (
    <PaginationLink
      aria-label={t('pagination.goToPrevious')}
      size="default"
      className={cn('gap-1 pl-0 lg:pl-2.5', className)}
      {...props}
    >
      <ChevronLeft className="h-3 w-3 lg:h-4 lg:w-4" />
      <span>{t('pagination.previous')}</span>
    </PaginationLink>
  )
}
PaginationPrevious.displayName = 'PaginationPrevious'

// ---- Next ----
const PaginationNext = ({
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const { t } = useTranslation()
  return (
    <PaginationLink
      aria-label={t('pagination.goToNext')}
      size="default"
      className={cn('gap-1 pr-2.5', className)}
      {...props}
    >
      <span>{t('pagination.next')}</span>
      <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4" />
    </PaginationLink>
  )
}
PaginationNext.displayName = 'PaginationNext'

// ---- Ellipsis ----
const PaginationEllipsis = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  const { t } = useTranslation()
  return (
    <span
      aria-hidden
      className={cn('flex h-9 w-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontal className="h-3 w-3 lg:h-4 lg:w-4" />
      <span className="sr-only">{t('pagination.morePages')}</span>
    </span>
  )
}
PaginationEllipsis.displayName = 'PaginationEllipsis'

// ---- Export ----
export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
