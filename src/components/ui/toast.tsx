import React from 'react'
import {
  Provider,
  Viewport,
  Root,
  Action,
  Close,
  Title,
  Description,
} from '@radix-ui/react-toast'
import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'

import { cn } from '@/lib/utils'

const ToastProvider = Provider

interface ToastViewportProps
  extends React.ComponentPropsWithoutRef<typeof Viewport> {
  className?: string
}

const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof Viewport>,
  ToastViewportProps
>(({ className, ...props }, ref) => (
  <Viewport
    ref={ref}
    className={cn(
      'fixed top-0 right-0 z-[9999] flex max-h-screen w-full flex-col p-4 md:max-w-[420px]',
      className
    )}
    {...props}
  />
))
ToastViewport.displayName = Viewport.displayName

const toastVariants = cva(
  'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full',
  {
    variants: {
      variant: {
        default: 'border bg-background text-foreground',
        destructive:
          'destructive group border-destructive bg-destructive text-destructive-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

interface ToastProps
  extends React.ComponentPropsWithoutRef<typeof Root>,
    VariantProps<typeof toastVariants> {
  className?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const Toast = React.forwardRef<React.ComponentRef<typeof Root>, ToastProps>(
  ({ className, variant, open, onOpenChange, ...props }, ref) => {
    return (
      <Root
        ref={ref}
        className={cn(toastVariants({ variant }), className)}
        open={open}
        onOpenChange={onOpenChange}
        {...props}
      />
    )
  }
)

Toast.displayName = Root.displayName

interface ToastActionProps
  extends React.ComponentPropsWithoutRef<typeof Action> {
  className?: string
}

const ToastAction = React.forwardRef<
  React.ComponentRef<typeof Action>,
  ToastActionProps
>(({ className, ...props }, ref) => (
  <Action
    ref={ref}
    className={cn(
      'inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive',
      className
    )}
    {...props}
  />
))
ToastAction.displayName = Action.displayName

interface ToastCloseProps extends React.ComponentPropsWithoutRef<typeof Close> {
  className?: string
}

const ToastClose = React.forwardRef<
  React.ComponentRef<typeof Close>,
  ToastCloseProps
>(({ className, ...props }, ref) => (
  <Close
    ref={ref}
    className={cn(
      'absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600',
      className
    )}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </Close>
))
ToastClose.displayName = Close.displayName

interface ToastTitleProps extends React.ComponentPropsWithoutRef<typeof Title> {
  className?: string
}

const ToastTitle = React.forwardRef<
  React.ComponentRef<typeof Title>,
  ToastTitleProps
>(({ className, ...props }, ref) => (
  <Title
    ref={ref}
    className={cn('text-sm font-semibold', className)}
    {...props}
  />
))
ToastTitle.displayName = Title.displayName

interface ToastDescriptionProps
  extends React.ComponentPropsWithoutRef<typeof Description> {
  className?: string
}

const ToastDescription = React.forwardRef<
  React.ComponentRef<typeof Description>,
  ToastDescriptionProps
>(({ className, ...props }, ref) => (
  <Description
    ref={ref}
    className={cn('text-sm opacity-90', className)}
    {...props}
  />
))
ToastDescription.displayName = Description.displayName

export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
}
