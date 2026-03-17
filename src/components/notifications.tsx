import React, { useState, useEffect, useRef } from 'react'
import { Bell, Check, Loader2, CheckCheck, X } from 'lucide-react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import type { Notification } from '@/models/notification'
import { updateBookingInvite } from '@/services/api/notificationApi'
import { useTranslation } from 'react-i18next'

interface NotificationsProps {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
  isLoadingMore: boolean
  hasMore: boolean
  markingAllRead: boolean
  onMarkAsRead: (id: string) => Promise<void>
  onMarkAllAsRead: () => Promise<void>
  onNotificationClick: (notification: Notification) => Promise<void>
  onLoadMore: () => Promise<void>
}

/**
 * Format date/time for display
 */
const formatDateTime = (dateString: string): string => {
  if (!dateString) return ''

  const date = new Date(dateString)
  return date.toLocaleString()
}

export const Notifications: React.FC<NotificationsProps> = ({
  notifications,
  unreadCount,
  isLoading,
  isLoadingMore,
  hasMore,
  markingAllRead,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick,
  onLoadMore,
}) => {
  const { t } = useTranslation()
  const [processingBookingId, setProcessingBookingId] = useState<string | null>(
    null
  )
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const observerTarget = useRef<HTMLDivElement>(null)

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !isLoadingMore &&
          !isLoading
        ) {
          onLoadMore()
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, isLoadingMore, isLoading, onLoadMore])

  /**
   * Extract booking ID from actionLink
   * Expected format: /api/students/update-invite/{bookingId}
   */
  const extractBookingId = (actionLink: string): string | null => {
    // Match /booking/{id}/ or /booking/{id} (with or without trailing slash)
    const match = actionLink.match(/\/update-invite\/(\d+)(?:\/|$)/)
    return match ? match[1] : null
  }

  /**
   * Handle booking invite approve/reject
   */
  const handleBookingAction = async (
    notification: Notification,
    accept: boolean
  ): Promise<void> => {
    if (!notification.actionLink) return

    const bookingId = extractBookingId(notification.actionLink)
    if (!bookingId) {
      console.error('Could not extract booking ID from actionLink')
      return
    }

    setProcessingBookingId(notification._id)

    try {
      await updateBookingInvite(bookingId, notification._id, accept)
      // Mark notification as read after action
      await onMarkAsRead(notification._id)
    } catch (error) {
      console.error('Error updating booking invite:', error)
    } finally {
      setProcessingBookingId(null)
    }
  }

  return (
    <div className="absolute right-0 mt-2 w-[440px] max-h-[600px] bg-white rounded-xl shadow-xl border border-gray-100 z-[1000] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              {t('notifications.title')}
            </h3>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs px-2 py-1">
                {unreadCount}
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMarkAllAsRead}
              disabled={markingAllRead}
              className="text-gray-600 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              {markingAllRead ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <CheckCheck className="w-4 h-4 mr-1" />
              )}
              {t('notifications.markAllRead')}
            </Button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto max-h-[400px]"
      >
        {notifications && notifications.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification, index) => (
              <div
                key={notification._id || index}
                className={`p-4 hover:bg-gray-50 transition-all duration-200 relative ${!notification.isRead
                    ? 'bg-blue-50/30 border-l-4 border-l-blue-500'
                    : ''
                  }`}
              >
                <div className="flex items-start gap-4">
                  {/* Notification Icon/Image */}
                  <div className="flex-shrink-0">
                    {notification.imageUrl ? (
                      <img
                        src={notification.imageUrl || '/placeholder.svg'}
                        alt="Notification"
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                        width={48}
                        height={48}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-100 text-blue-600">
                        <Bell className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  {/* Notification Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <p
                        className={`text-sm font-medium line-clamp-2 leading-5 ${!notification.isRead
                            ? 'text-gray-900'
                            : 'text-gray-700'
                          }`}
                      >
                        {notification.message}
                      </p>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>

                    {/* Booking Invite Actions */}
                    {notification.type === 'BOOKING_INVITE' &&
                      !notification.isRead && (
                        <div className="flex items-center gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={e => {
                              e.stopPropagation()
                              handleBookingAction(notification, true)
                            }}
                            disabled={
                              processingBookingId === notification._id ||
                              isLoading
                            }
                            className="h-7 text-xs bg-green-600 hover:bg-green-700"
                          >
                            {processingBookingId === notification._id ? (
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            ) : (
                              <Check className="w-3 h-3 mr-1" />
                            )}
                            {t('notifications.approve')}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={e => {
                              e.stopPropagation()
                              handleBookingAction(notification, false)
                            }}
                            disabled={
                              processingBookingId === notification._id ||
                              isLoading
                            }
                            className="h-7 text-xs"
                          >
                            {processingBookingId === notification._id ? (
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            ) : (
                              <X className="w-3 h-3 mr-1" />
                            )}
                            {t('notifications.reject')}
                          </Button>
                        </div>
                      )}

                    {/* Regular notification click handler */}
                    {notification.type !== 'BOOKING_INVITE' && (
                      <div
                        className="mt-2 cursor-pointer"
                        onClick={() => onNotificationClick(notification)}
                      >
                        <span className="text-xs text-gray-500">
                          {formatDateTime(notification.createdAt)}
                        </span>
                      </div>
                    )}

                    {/* Timestamp for booking invites */}
                    {notification.type === 'BOOKING_INVITE' && (
                      <div className="mt-2">
                        <span className="text-xs text-gray-500">
                          {formatDateTime(notification.createdAt)}
                        </span>
                      </div>
                    )}

                    {/* Mark as Read Button (for non-booking invites) */}
                    {notification.type !== 'BOOKING_INVITE' &&
                      !notification.isRead && (
                        <button
                          onClick={e => {
                            e.stopPropagation()
                            onMarkAsRead(notification._id)
                          }}
                          disabled={isLoading}
                          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors duration-200 disabled:opacity-50"
                          aria-label="Mark as read"
                        >
                          {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                        </button>
                      )}
                  </div>
                </div>
              </div>
            ))}

            {/* Infinite scroll trigger */}
            {hasMore && (
              <div ref={observerTarget} className="py-4 flex justify-center">
                {isLoadingMore && (
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                )}
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="w-20 h-20 mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <Bell className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('notifications.noNotifications')}
            </h3>
            <p className="text-sm text-gray-500 text-center max-w-sm">
              {t('notifications.noNotificationsDesc')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
