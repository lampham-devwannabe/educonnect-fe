import React, { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  Users,
  Gift,
  Shield,
  Radio,
  MoreHorizontal,
  Loader2,
  Check,
  CheckCheck,
} from 'lucide-react'

import type { Notification } from '@/models/notification'
import { Badge } from './badge'
import { Button } from './button'
import { formatDateTime } from '@/utils/dateformate'

interface NotificationDropdownProps {
  isOpen: boolean
  triggerRef: HTMLButtonElement | null
  notificationData: Notification[]
  loading: boolean
  markingAllRead: boolean
  onClose: () => void
  onMarkAsRead: (id: string) => void
  onMarkAllAsRead: () => void
  onNotificationClick: (notification: Notification) => void
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  triggerRef,
  notificationData,
  loading,
  markingAllRead,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick,
}) => {
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [isVisible, setIsVisible] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Optimize position calculation
  const updatePosition = useCallback(() => {
    if (triggerRef) {
      const rect = triggerRef.getBoundingClientRect()
      setPosition({
        top: rect.bottom + 8,
        left: rect.left,
      })
    }
  }, [triggerRef])

  useEffect(() => {
    if (isOpen) {
      // Step 1: Render component
      setShouldRender(true)
      updatePosition()

      // Step 2: Trigger animation after render
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true)
        })
      })
    } else {
      // Step 1: Trigger exit animation
      setIsVisible(false)

      // Step 2: Remove from DOM after animation
      const timer = setTimeout(() => {
        setShouldRender(false)
      }, 200) // Match transition duration

      return () => clearTimeout(timer)
    }
  }, [isOpen, updatePosition])

  // Update position on scroll/resize
  useEffect(() => {
    if (isOpen) {
      window.addEventListener('scroll', updatePosition, true)
      window.addEventListener('resize', updatePosition)

      return () => {
        window.removeEventListener('scroll', updatePosition, true)
        window.removeEventListener('resize', updatePosition)
      }
    }
  }, [isOpen, updatePosition])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        triggerRef &&
        !triggerRef.contains(event.target as Node)
      ) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, triggerRef, onClose])

  const getNotificationIcon = useCallback((type: string) => {
    const iconMap: Record<string, React.JSX.Element> = {
      CoursePurchase: <BookOpen className="w-5 h-5" />,
      BookTutorShip: <Users className="w-5 h-5" />,
      Referral: <Gift className="w-5 h-5" />,
      ADMINNotification: <Shield className="w-5 h-5" />,
      Broadcast: <Radio className="w-5 h-5" />,
      Other: <MoreHorizontal className="w-5 h-5" />,
    }
    return iconMap[type] || iconMap['Other']
  }, [])

  const getNotificationColor = useCallback((type: string) => {
    const colorMap: Record<string, string> = {
      CoursePurchase: 'bg-blue-100 text-blue-600',
      BookTutorShip: 'bg-purple-100 text-purple-600',
      Referral: 'bg-green-100 text-green-600',
      ADMINNotification: 'bg-red-100 text-red-600',
      Broadcast: 'bg-orange-100 text-orange-600',
      Other: 'bg-gray-100 text-gray-600',
    }
    return colorMap[type] || colorMap['Other']
  }, [])

  const unreadCount = notificationData?.filter(n => !n.isRead).length || 0

  // Don't render until shouldRender is true
  if (!shouldRender) return null

  return createPortal(
    <div
      ref={dropdownRef}
      className={`fixed w-[440px] max-w-[90vw] max-h-[600px] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden transition-all duration-200 ease-out ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 99999,
        transformOrigin: 'top left',
      }}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs px-2 py-1">
                {unreadCount}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link to="/notification">
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                View All
              </Button>
            </Link>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onMarkAllAsRead}
                disabled={markingAllRead}
                className="text-gray-600 hover:text-gray-700 hover:bg-gray-100"
              >
                {markingAllRead ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCheck className="w-4 h-4" />
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="overflow-y-auto max-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : notificationData && notificationData.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {notificationData.map((notification, index) => (
              <div
                key={notification._id || index}
                className={`p-4 hover:bg-gray-50 transition-all cursor-pointer ${
                  !notification.isRead
                    ? 'bg-blue-50/30 border-l-4 border-l-blue-500'
                    : ''
                }`}
                onClick={() => onNotificationClick(notification)}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {notification.imageUrl ? (
                      <img
                        src={notification.imageUrl}
                        alt="Notification"
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                      />
                    ) : (
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${getNotificationColor(notification.type)}`}
                      >
                        {getNotificationIcon(notification.type)}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h4
                        className={`text-sm font-medium line-clamp-2 ${
                          !notification.isRead
                            ? 'text-gray-900'
                            : 'text-gray-700'
                        }`}
                      >
                        {notification.type}
                      </h4>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {notification.message}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <Badge variant="secondary" className="text-xs">
                        {notification.type.replace(/([A-Z])/g, ' $1').trim()}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {formatDateTime(notification.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Mark as Read */}
                  {!notification.isRead && (
                    <button
                      onClick={e => {
                        e.stopPropagation()
                        onMarkAsRead(notification._id)
                      }}
                      disabled={loading}
                      className="flex-shrink-0 p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="w-20 h-20 mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <Bell className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No notifications yet
            </h3>
            <p className="text-sm text-gray-500 text-center max-w-sm">
              When you have new notifications, they&apos;ll appear here to keep
              you updated.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {notificationData && notificationData.length > 0 && (
        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50">
          <Link to="/notification">
            <Button
              variant="outline"
              className="w-full text-gray-700 hover:bg-gray-100"
            >
              View All Notifications
            </Button>
          </Link>
        </div>
      )}
    </div>,
    document.body
  )
}

export default NotificationDropdown
