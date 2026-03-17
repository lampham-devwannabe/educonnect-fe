import axios from '@/services/axios'
import type { Notification } from '@/models/notification'
import type { apiResponse } from '@/models/apiResponse'
import { apiResponseCodes } from '@/constants/const'

export interface NotificationResponse {
  id: number
  title?: string | null
  message: string
  type: 'TYPICAL' | 'BOOKING_INVITE'
  isRead: boolean
  timestamp: string // ISO 8601 format
  imageUrl?: string | null
  actionLink?: string | null
}

export interface PaginatedNotificationResponse {
  content: NotificationResponse[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

/**
 * Maps API NotificationResponse to internal Notification model
 */
export function mapNotificationResponse(
  response: NotificationResponse
): Notification {
  return {
    _id: response.id.toString(),
    message: response.message,
    type: response.type,
    isRead: response.isRead,
    createdAt: response.timestamp,
    actionLink: response.actionLink || undefined,
    imageUrl: response.imageUrl || undefined,
  }
}

/**
 * Get paginated notifications
 */
export async function getNotifications(
  page: number = 0,
  size: number = 10
): Promise<Notification[]> {
  try {
    const response = await axios.get<
      apiResponse<PaginatedNotificationResponse>
    >(`/notifications?page=${page}&size=${size}`)

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result?.content
    ) {
      return response.data.result.content.map(mapNotificationResponse)
    }

    return []
  } catch (error) {
    console.error('Error fetching notifications:', error)
    throw error
  }
}

/**
 * Mark a notification as read
 */
export async function markNotificationAsRead(
  notificationId: string
): Promise<void> {
  try {
    const response = await axios.put<apiResponse<void>>(
      `/notifications/${notificationId}/read`
    )

    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(
        response.data.message || 'Failed to mark notification as read'
      )
    }
  } catch (error) {
    console.error('Error marking notification as read:', error)
    throw error
  }
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsAsRead(): Promise<void> {
  try {
    const response = await axios.put<apiResponse<void>>(
      '/notifications/read-all'
    )

    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(
        response.data.message || 'Failed to mark all notifications as read'
      )
    }
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
    throw error
  }
}

/**
 * Get unread notification count
 */
export async function getUnreadNotificationCount(): Promise<number> {
  try {
    const response = await axios.get<apiResponse<{ count: number }>>(
      '/notifications/unread-count'
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result.count || 0
    }

    return 0
  } catch (error) {
    console.error('Error fetching unread notification count:', error)
    return 0
  }
}

/**
 * Accept or reject a booking invite
 * @param bookingId The booking ID from the actionLink
 * @param notificationId The notification ID
 * @param accept true to accept, false to reject
 */
export async function updateBookingInvite(
  bookingId: string,
  notificationId: string,
  accept: boolean
): Promise<void> {
  try {
    // Use URLSearchParams for form data encoding
    const params = new URLSearchParams()
    params.append('accept', accept.toString())
    params.append('notificationId', notificationId)

    const response = await axios.post<apiResponse<void>>(
      `/students/update-invite/${bookingId}`,
      params,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    )

    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(
        response.data.message || 'Failed to update booking invite'
      )
    }
  } catch (error) {
    console.error('Error updating booking invite:', error)
    throw error
  }
}
