import { useState, useEffect, useCallback, useRef } from 'react'
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
  updateBookingInvite,
  mapNotificationResponse,
  type NotificationResponse,
} from '@/services/api/notificationApi'
import {
  getNotificationWebSocketService,
  type NotificationWebSocketCallbacks,
} from '@/services/notificationWebSocket'
import type { Notification } from '@/models/notification'
import { getCookie, TOKEN_COOKIE_NAME } from '@/utils/cookies'

export interface UseNotificationsOptions {
  /**
   * Enable WebSocket real-time updates
   * @default true
   */
  enableWebSocket?: boolean

  /**
   * Initial page size for fetching notifications
   * @default 10
   */
  pageSize?: number

  /**
   * Auto-fetch notifications on mount
   * @default true
   */
  autoFetch?: boolean

  /**
   * Poll interval for unread count (in milliseconds)
   * Set to 0 to disable polling
   * @default 30000 (30 seconds)
   */
  pollInterval?: number
}

export interface UseNotificationsReturn {
  /**
   * List of notifications
   */
  notifications: Notification[]

  /**
   * Unread notification count
   */
  unreadCount: number

  /**
   * Loading state for fetching notifications
   */
  isLoading: boolean

  /**
   * Loading state for loading more notifications
   */
  isLoadingMore: boolean

  /**
   * Whether there are more notifications to load
   */
  hasMore: boolean

  /**
   * WebSocket connection status
   */
  isConnected: boolean

  /**
   * Error state
   */
  error: Error | null

  /**
   * Fetch notifications (paginated)
   */
  fetchNotifications: (
    page?: number,
    size?: number,
    append?: boolean
  ) => Promise<void>

  /**
   * Load more notifications (for infinite scroll)
   */
  loadMoreNotifications: () => Promise<void>

  /**
   * Mark a notification as read
   */
  markAsRead: (notificationId: string) => Promise<void>

  /**
   * Mark all notifications as read
   */
  markAllAsRead: () => Promise<void>

  /**
   * Accept or reject a booking invite
   */
  handleBookingInvite: (
    bookingId: string,
    notificationId: string,
    accept: boolean
  ) => Promise<void>

  /**
   * Refresh unread count
   */
  refreshUnreadCount: () => Promise<void>

  /**
   * Add a new notification (for WebSocket updates)
   */
  addNotification: (notification: Notification) => void

  /**
   * Update notification in list
   */
  updateNotification: (
    notificationId: string,
    updates: Partial<Notification>
  ) => void
}

/**
 * Hook for managing notifications with REST API and WebSocket support
 */
export function useNotifications(
  options: UseNotificationsOptions = {}
): UseNotificationsReturn {
  const {
    enableWebSocket = true,
    pageSize = 10,
    autoFetch = true,
    pollInterval = 30000,
  } = options

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [error, setError] = useState<Error | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(0)
  const [hasMore, setHasMore] = useState<boolean>(true)

  const wsServiceRef = useRef(getNotificationWebSocketService())
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastTokenRef = useRef<string | null>(null)

  /**
   * Fetch notifications from REST API
   */
  const fetchNotifications = useCallback(
    async (
      page: number = 0,
      size: number = pageSize,
      append: boolean = false
    ) => {
      // Check if user is logged in
      const token = getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
      if (!token) {
        console.warn('No token available, skipping notification fetch')
        setIsLoading(false)
        setIsLoadingMore(false)
        return
      }

      if (append) {
        setIsLoadingMore(true)
      } else {
        setIsLoading(true)
        setCurrentPage(0)
      }
      setError(null)

      try {
        const fetchedNotifications = await getNotifications(page, size)

        if (append) {
          // Append to existing notifications
          setNotifications(prev => [...prev, ...fetchedNotifications])
        } else {
          // Replace notifications
          setNotifications(fetchedNotifications)
        }

        // Check if there are more pages
        setHasMore(fetchedNotifications.length === size)
        setCurrentPage(page)
      } catch (err) {
        const error =
          err instanceof Error
            ? err
            : new Error('Failed to fetch notifications')
        setError(error)
        console.error('Error fetching notifications:', err)
      } finally {
        setIsLoading(false)
        setIsLoadingMore(false)
      }
    },
    [pageSize]
  )

  /**
   * Load more notifications (for infinite scroll)
   */
  const loadMoreNotifications = useCallback(async () => {
    if (!hasMore || isLoadingMore || isLoading) {
      return
    }

    const nextPage = currentPage + 1
    await fetchNotifications(nextPage, pageSize, true)
  }, [
    currentPage,
    hasMore,
    isLoadingMore,
    isLoading,
    pageSize,
    fetchNotifications,
  ])

  /**
   * Refresh unread count
   */
  const refreshUnreadCount = useCallback(async () => {
    // Check if user is logged in
    const token = getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
    if (!token) {
      console.warn('No token available, skipping unread count fetch')
      return
    }

    try {
      const count = await getUnreadNotificationCount()
      setUnreadCount(count)
    } catch (err) {
      console.error('Error fetching unread count:', err)
    }
  }, [])

  /**
   * Mark a notification as read
   */
  const markAsRead = useCallback(
    async (notificationId: string) => {
      try {
        await markNotificationAsRead(notificationId)

        // Update local state
        setNotifications(prev =>
          prev.map(n => (n._id === notificationId ? { ...n, isRead: true } : n))
        )

        // Update unread count
        await refreshUnreadCount()
      } catch (err) {
        console.error('Error marking notification as read:', err)
        throw err
      }
    },
    [refreshUnreadCount]
  )

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = useCallback(async () => {
    try {
      await markAllNotificationsAsRead()

      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))

      setUnreadCount(0)
    } catch (err) {
      console.error('Error marking all notifications as read:', err)
      throw err
    }
  }, [])

  /**
   * Handle booking invite (accept/reject)
   */
  const handleBookingInvite = useCallback(
    async (bookingId: string, notificationId: string, accept: boolean) => {
      try {
        await updateBookingInvite(bookingId, notificationId, accept)
        // Optionally refresh notifications after action
        await refreshUnreadCount()
      } catch (err) {
        console.error('Error updating booking invite:', err)
        throw err
      }
    },
    [refreshUnreadCount]
  )

  /**
   * Add a new notification (from WebSocket)
   */
  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => {
      // Avoid duplicates
      const exists = prev.some(n => n._id === notification._id)
      if (exists) {
        return prev
      }

      // Add to beginning of list
      return [notification, ...prev]
    })

    // Update unread count if notification is unread
    if (!notification.isRead) {
      setUnreadCount(prev => prev + 1)
    }
  }, [])

  /**
   * Update notification in list
   */
  const updateNotification = useCallback(
    (notificationId: string, updates: Partial<Notification>) => {
      setNotifications(prev =>
        prev.map(n => (n._id === notificationId ? { ...n, ...updates } : n))
      )

      // Update unread count if isRead status changed
      if (updates.isRead !== undefined) {
        setUnreadCount(prev => {
          if (updates.isRead) {
            return Math.max(0, prev - 1)
          } else {
            return prev + 1
          }
        })
      }
    },
    []
  )

  /**
   * Setup WebSocket connection
   */
  useEffect(() => {
    if (!enableWebSocket) {
      return
    }

    const token =
      getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
    if (!token) {
      console.warn('No token available, skipping WebSocket connection')
      return
    }

    lastTokenRef.current = token

    const callbacks: NotificationWebSocketCallbacks = {
      onNotification: (notificationResponse: NotificationResponse) => {
        const notification = mapNotificationResponse(notificationResponse)
        addNotification(notification)
      },
      onConnect: () => {
        setIsConnected(true)
        // Refresh unread count on connect
        refreshUnreadCount()
      },
      onDisconnect: () => {
        setIsConnected(false)
      },
      onError: err => {
        setError(err)
        setIsConnected(false)
      },
    }

    wsServiceRef.current.connect(callbacks)

    return () => {
      wsServiceRef.current.disconnect()
    }
  }, [enableWebSocket, addNotification, refreshUnreadCount])

  /**
   * Monitor token changes and update WebSocket connection
   */
  useEffect(() => {
    if (!enableWebSocket) {
      return
    }

    const checkTokenChange = () => {
      const currentToken =
        getCookie(TOKEN_COOKIE_NAME) ||
        sessionStorage.getItem(TOKEN_COOKIE_NAME)

      if (currentToken && currentToken !== lastTokenRef.current) {
        lastTokenRef.current = currentToken
        wsServiceRef.current.updateToken()
      }
    }

    // Check token changes periodically
    const tokenCheckInterval = setInterval(checkTokenChange, 5000)

    return () => {
      clearInterval(tokenCheckInterval)
    }
  }, [enableWebSocket])

  /**
   * Auto-fetch notifications on mount
   */
  useEffect(() => {
    if (autoFetch) {
      fetchNotifications()
      refreshUnreadCount()
    }
  }, [autoFetch, fetchNotifications, refreshUnreadCount])

  /**
   * Setup polling for unread count (if WebSocket is disabled or as backup)
   */
  useEffect(() => {
    // Check if user is logged in before setting up polling
    const token = getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
    if (!token) {
      return
    }

    if (pollInterval > 0) {
      pollIntervalRef.current = setInterval(() => {
        refreshUnreadCount()
      }, pollInterval)

      return () => {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
        }
      }
    }
  }, [pollInterval, refreshUnreadCount])

  return {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    isConnected,
    error,
    fetchNotifications,
    loadMoreNotifications,
    markAsRead,
    markAllAsRead,
    handleBookingInvite,
    refreshUnreadCount,
    addNotification,
    updateNotification,
  }
}
