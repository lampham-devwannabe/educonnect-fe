import type {
  Conversation,
  ConversationParticipant,
} from '@/models/conversation'
import type { User } from '@/models/user'

/**
 * Generate conversation ID for two authenticated users
 * Always sorted to ensure consistency regardless of who initiates
 *
 * @example
 * generateConversationId('user-123', 'user-456')
 * // Returns: "user-123_user-456"
 *
 * generateConversationId('user-456', 'user-123')
 * // Returns: "user-123_user-456" (same as above)
 */
export function generateConversationId(
  userId1: string,
  userId2: string
): string {
  const sortedIds = [userId1, userId2].sort()
  return `${sortedIds[0]}_${sortedIds[1]}`
}

/**
 * Generate conversation ID for anonymous chat
 *
 * @param userId - Optional user ID to include in conversation ID
 * @returns Anonymous conversation ID
 *
 * @example
 * generateAnonymousConversationId('user-123')
 * // Returns: "anon_user-123_1730000000000"
 *
 * generateAnonymousConversationId()
 * // Returns: "anon_1730000000000_abc123def"
 */
export function generateAnonymousConversationId(userId?: string): string {
  const timestamp = Date.now()
  const randomId = crypto.randomUUID().split('-')[0]

  return userId
    ? `anon_${userId}_${timestamp}`
    : `anon_${timestamp}_${randomId}`
}

/**
 * Bot constants for AI chat
 */
export const BOT_ID = 'bot'
export const BOT_NAME = 'Educonnect Assistant'
export const BOT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/13330/13330989.png'

/**
 * Generate conversation ID for AI chat with bot
 * Format: {userId}_bot or anon_{sessionId}_bot
 *
 * @param userId - User ID (can be null for anonymous)
 * @returns AI conversation ID
 *
 * @example
 * generateAIConversationId('user-123')
 * // Returns: "user-123_bot"
 *
 * generateAIConversationId(null)
 * // Returns: "anon_abc123_bot"
 */
export function generateAIConversationId(userId: string | null): string {
  if (userId) {
    return `${userId}_${BOT_ID}`
  }
  const anonUser = getOrCreateAnonymousUser()
  return `${anonUser.id}_${BOT_ID}`
}

/**
 * Check if conversation is with AI bot
 *
 * @param conversationId - The conversation ID to check
 * @returns true if conversation is with bot
 */
export function isAIConversation(conversationId: string): boolean {
  return conversationId.endsWith(`_${BOT_ID}`)
}

/**
 * Check if conversation is with AI bot by participant ID
 *
 * @param participantId - The participant ID to check
 * @returns true if participant is bot
 */
export function isBotParticipant(participantId: string | null): boolean {
  return participantId === BOT_ID
}

/**
 * Check if conversation involves anonymous users
 *
 * @param conversationId - The conversation ID to check
 * @returns true if conversation is anonymous
 *
 * @example
 * isAnonymousConversation('anon_1730000000000_abc123') // true
 * isAnonymousConversation('user-123_user-456') // false
 */
export function isAnonymousConversation(conversationId: string): boolean {
  return conversationId.startsWith('anon_')
}

/**
 * Extract user IDs from conversation ID
 *
 * @param conversationId - The conversation ID
 * @returns Array of user IDs or null if anonymous
 *
 * @example
 * extractUserIdsFromConversationId('user-123_user-456')
 * // Returns: ['user-123', 'user-456']
 *
 * extractUserIdsFromConversationId('anon_1730000000000_abc123')
 * // Returns: null
 */
export function extractUserIdsFromConversationId(
  conversationId: string
): string[] | null {
  if (isAnonymousConversation(conversationId)) {
    return null
  }

  return conversationId.split('_')
}

/**
 * Get the other participant in a conversation
 *
 * @param conversation - The conversation object
 * @param currentUserId - Current user's ID
 * @returns The other participant's info
 *
 * @example
 * const otherUser = getOtherParticipant(conversation, 'user-123')
 * // Returns: { id: 'user-456', name: 'John Doe', avatar: '...' }
 */
export function getOtherParticipant(
  conversation: Conversation,
  currentUserId: string | null
): ConversationParticipant {
  if (conversation.participant_1_id === currentUserId) {
    return {
      id: conversation.participant_2_id,
      name: conversation.participant_2_name,
      avatar: conversation.participant_2_avatar,
    }
  }

  return {
    id: conversation.participant_1_id,
    name: conversation.participant_1_name,
    avatar: conversation.participant_1_avatar,
  }
}

/**
 * Format user's full name from User object
 *
 * @param user - User object
 * @returns Formatted full name
 *
 * @example
 * formatUserName({ firstName: 'John', lastName: 'Doe', username: 'johndoe' })
 * // Returns: "John Doe"
 *
 * formatUserName({ firstName: '', lastName: '', username: 'johndoe' })
 * // Returns: "johndoe"
 */
export function formatUserName(user: User): string {
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim()
  return fullName || user.username || 'Unknown User'
}

/**
 * Generate a random guest name for anonymous users
 *
 * @returns Guest name with random number
 *
 * @example
 * generateGuestName()
 * // Returns: "Guest_7a3b2"
 */
export function generateGuestName(): string {
  const randomId = crypto.randomUUID().split('-')[0].substring(0, 5)
  return `Guest_${randomId}`
}

/**
 * Get or create anonymous user info from local storage
 *
 * @returns Anonymous user info
 */
export interface AnonymousUser {
  id: string
  name: string
  avatar: string | null
}

const ANONYMOUS_USER_KEY = 'anonymous_chat_user'

export function getOrCreateAnonymousUser(): AnonymousUser {
  const stored = localStorage.getItem(ANONYMOUS_USER_KEY)

  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      // If parsing fails, create new
    }
  }

  const anonymousUser: AnonymousUser = {
    id: `anon_${crypto.randomUUID()}`,
    name: generateGuestName(),
    avatar: null,
  }

  localStorage.setItem(ANONYMOUS_USER_KEY, JSON.stringify(anonymousUser))
  return anonymousUser
}

/**
 * Update anonymous user info in local storage
 *
 * @param user - Partial anonymous user info to update
 */
export function updateAnonymousUser(
  user: Partial<AnonymousUser>
): AnonymousUser {
  const current = getOrCreateAnonymousUser()
  const updated = { ...current, ...user }
  localStorage.setItem(ANONYMOUS_USER_KEY, JSON.stringify(updated))
  return updated
}

/**
 * Clear anonymous user info from local storage
 */
export function clearAnonymousUser(): void {
  localStorage.removeItem(ANONYMOUS_USER_KEY)
}

/**
 * Format message timestamp for display
 *
 * @param timestamp - ISO timestamp string
 * @returns Formatted time string
 *
 * @example
 * formatMessageTime('2024-01-15T10:30:00Z')
 * // Returns: "10:30 AM"
 */
export function formatMessageTime(timestamp: string): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

/**
 * Format conversation date for display
 * Shows time if today, date if this year, full date otherwise
 *
 * @param timestamp - ISO timestamp string
 * @returns Formatted date string
 *
 * @example
 * formatConversationDate('2024-01-15T10:30:00Z')
 * // Returns: "10:30 AM" (if today)
 * // Returns: "Jan 15" (if this year)
 * // Returns: "Jan 15, 2023" (if previous year)
 */
export function formatConversationDate(timestamp: string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const isThisYear = date.getFullYear() === now.getFullYear()

  if (isToday) {
    return formatMessageTime(timestamp)
  }

  if (isThisYear) {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Truncate message content for preview
 *
 * @param content - Message content
 * @param maxLength - Maximum length (default: 50)
 * @returns Truncated content with ellipsis
 *
 * @example
 * truncateMessage('This is a very long message that should be truncated', 20)
 * // Returns: "This is a very lon..."
 */
export function truncateMessage(
  content: string,
  maxLength: number = 50
): string {
  if (content.length <= maxLength) {
    return content
  }

  return `${content.substring(0, maxLength)}...`
}
