import SockJS from 'sockjs-client'
import { Client, type IMessage } from '@stomp/stompjs'
import { getCookie, TOKEN_COOKIE_NAME } from '@/utils/cookies'
import type { NotificationResponse } from './api/notificationApi'

/**
 * Get WebSocket URL from API base URL
 */
function getWebSocketUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080' // use http for local

  return apiUrl.replace(/\/api$/, '') + '/ws/notifications'
}

/**
 * Get current JWT token
 */
function getToken(): string | null {
  return (
    getCookie(TOKEN_COOKIE_NAME) || sessionStorage.getItem(TOKEN_COOKIE_NAME)
  )
}

export interface NotificationWebSocketCallbacks {
  onNotification: (notification: NotificationResponse) => void
  onConnect?: () => void
  onDisconnect?: () => void
  onError?: (error: Error) => void
}

/**
 * Notification WebSocket Service
 * Manages STOMP connection for real-time notifications
 */
export class NotificationWebSocketService {
  private client: Client | null = null
  private callbacks: NotificationWebSocketCallbacks | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10
  private isManualDisconnect = false

  /**
   * Initialize and connect WebSocket
   */
  connect(callbacks: NotificationWebSocketCallbacks): void {
    if (this.client?.connected) {
      console.warn('WebSocket already connected')
      return
    }

    this.callbacks = callbacks
    this.isManualDisconnect = false

    const token = getToken()
    if (!token) {
      console.warn('No token available for WebSocket connection')
      return
    }

    this.client = new Client({
      webSocketFactory: () => new SockJS(getWebSocketUrl()),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      connectionTimeout: 10000,
    })

    // Configure connection headers with JWT token
    this.client.configure({
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })

    // Handle successful connection
    this.client.onConnect = () => {
      this.reconnectAttempts = 0

      // Subscribe to user-specific notification queue
      if (this.client) {
        this.client.subscribe(
          '/user/queue/notifications',
          (message: IMessage) => {
            try {
              const notification: NotificationResponse = JSON.parse(
                message.body
              )
              this.callbacks?.onNotification(notification)
            } catch (error) {
              console.error('Error parsing notification message:', error)
              this.callbacks?.onError?.(
                new Error('Failed to parse notification')
              )
            }
          }
        )
      }

      this.callbacks?.onConnect?.()
    }

    // Handle disconnection
    this.client.onDisconnect = () => {
      this.callbacks?.onDisconnect?.()

      // Auto-reconnect unless manually disconnected
      if (
        !this.isManualDisconnect &&
        this.reconnectAttempts < this.maxReconnectAttempts
      ) {
        this.reconnectAttempts++
        setTimeout(() => {
          this.reconnect()
        }, 5000)
      }
    }

    // Handle connection errors
    this.client.onStompError = frame => {
      console.error('STOMP error:', frame)
      this.callbacks?.onError?.(
        new Error(frame.headers['message'] || 'STOMP connection error')
      )
    }

    // Handle WebSocket errors
    this.client.onWebSocketError = event => {
      console.error('WebSocket error:', event)
      this.callbacks?.onError?.(new Error('WebSocket connection error'))
    }

    // Activate the connection
    try {
      this.client.activate()
    } catch (error) {
      console.error('Error activating WebSocket:', error)
      this.callbacks?.onError?.(error as Error)
    }
  }

  /**
   * Reconnect with updated token
   */
  reconnect(): void {
    if (this.client?.connected) {
      this.disconnect()
    }

    // Small delay before reconnecting
    setTimeout(() => {
      if (this.callbacks) {
        this.connect(this.callbacks)
      }
    }, 1000)
  }

  /**
   * Update connection headers with new token (for token refresh)
   */
  updateToken(): void {
    const token = getToken()
    if (!token || !this.client) {
      return
    }

    // If connected, disconnect and reconnect with new token
    if (this.client.connected) {
      this.reconnect()
    } else {
      // Update headers for next connection
      this.client.configure({
        connectHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    }
  }

  /**
   * Disconnect WebSocket
   */
  disconnect(): void {
    this.isManualDisconnect = true

    if (this.client) {
      if (this.client.connected) {
        this.client.deactivate()
      }
      this.client = null
    }
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.client?.connected || false
  }
}

// Singleton instance
let webSocketService: NotificationWebSocketService | null = null

/**
 * Get or create WebSocket service instance
 */
export function getNotificationWebSocketService(): NotificationWebSocketService {
  if (!webSocketService) {
    webSocketService = new NotificationWebSocketService()
  }
  return webSocketService
}
