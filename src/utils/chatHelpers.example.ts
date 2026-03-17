/**
 * Examples of how to use chatHelpers utility functions
 * This file is for documentation purposes only
 */

import {
  generateConversationId,
  generateAnonymousConversationId,
  isAnonymousConversation,
  extractUserIdsFromConversationId,
  getOtherParticipant,
  formatUserName,
  generateGuestName,
  getOrCreateAnonymousUser,
  updateAnonymousUser,
  clearAnonymousUser,
  formatMessageTime,
  formatConversationDate,
  truncateMessage,
} from './chatHelpers'
import type { User } from '@/models/user'
import type { Conversation } from '@/models/conversation'

// ============================================
// Example 1: Creating a conversation between two authenticated users
// ============================================
function exampleCreateAuthConversation() {
  const currentUserId = 'user-123'
  const otherUserId = 'user-456'

  // Generate consistent conversation ID (always same order)
  const conversationId = generateConversationId(currentUserId, otherUserId)
  console.log(conversationId) // "user-123_user-456"

  // No matter the order, you get the same ID
  const conversationId2 = generateConversationId(otherUserId, currentUserId)
  console.log(conversationId === conversationId2) // true
}

// ============================================
// Example 2: Creating an anonymous conversation
// ============================================
function exampleCreateAnonymousConversation() {
  // For anonymous user chatting with authenticated user
  const userId = 'user-123'
  const conversationId = generateAnonymousConversationId(userId)
  console.log(conversationId) // "anon_user-123_1730000000000"

  // For completely anonymous chat (two anonymous users)
  const anonConversationId = generateAnonymousConversationId()
  console.log(anonConversationId) // "anon_1730000000000_abc123def"

  // Check if conversation is anonymous
  console.log(isAnonymousConversation(conversationId)) // true
  console.log(isAnonymousConversation('user-123_user-456')) // false
}

// ============================================
// Example 3: Managing anonymous users
// ============================================
function exampleAnonymousUserManagement() {
  // Get or create anonymous user (stored in localStorage)
  const anonUser = getOrCreateAnonymousUser()
  console.log(anonUser)
  // { id: "anon_...", name: "Guest_7a3b2", avatar: null }

  // Update anonymous user name
  const updated = updateAnonymousUser({ name: 'John Doe' })
  console.log(updated.name) // "John Doe"

  // Clear anonymous user on logout
  clearAnonymousUser()

  // Generate random guest name
  const guestName = generateGuestName()
  console.log(guestName) // "Guest_7a3b2"
}

// ============================================
// Example 4: Working with conversations
// ============================================
function exampleWorkingWithConversations() {
  const conversation: Conversation = {
    id: 'user-123_user-456',
    participant_1_id: 'user-123',
    participant_1_name: 'Alice Smith',
    participant_1_avatar: 'https://example.com/alice.jpg',
    participant_2_id: 'user-456',
    participant_2_name: 'Bob Jones',
    participant_2_avatar: 'https://example.com/bob.jpg',
    last_message_content: 'Hello there!',
    last_message_at: '2024-01-15T10:30:00Z',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:30:00Z',
    is_anonymous: false,
  }

  const currentUserId = 'user-123'

  // Get the other participant
  const otherUser = getOtherParticipant(conversation, currentUserId)
  console.log(otherUser)
  // { id: "user-456", name: "Bob Jones", avatar: "https://..." }

  // Extract user IDs from conversation ID
  const userIds = extractUserIdsFromConversationId(conversation.id)
  console.log(userIds) // ["user-123", "user-456"]

  // Returns null for anonymous conversations
  const anonIds = extractUserIdsFromConversationId('anon_1730000000000_abc123')
  console.log(anonIds) // null
}

// ============================================
// Example 5: Formatting user information
// ============================================
function exampleFormattingUserInfo() {
  const user: User = {
    userId: 'user-123',
    username: 'johndoe',
    email: 'john@example.com',
    firstName: 'John',
    lastName: 'Doe',
    phoneNumber: '1234567890',
  }

  // Format full name
  const fullName = formatUserName(user)
  console.log(fullName) // "John Doe"

  // If no first/last name, falls back to username
  const userNoName: User = {
    ...user,
    firstName: '',
    lastName: '',
  }
  const fallbackName = formatUserName(userNoName)
  console.log(fallbackName) // "johndoe"
}

// ============================================
// Example 6: Formatting dates and messages
// ============================================
function exampleFormattingDatesAndMessages() {
  const timestamp = '2024-01-15T10:30:00Z'

  // Format message time (just time)
  const messageTime = formatMessageTime(timestamp)
  console.log(messageTime) // "10:30 AM"

  // Format conversation date (smart formatting)
  const conversationDate = formatConversationDate(timestamp)
  console.log(conversationDate)
  // "10:30 AM" (if today)
  // "Jan 15" (if this year)
  // "Jan 15, 2023" (if previous year)

  // Truncate long messages
  const longMessage =
    'This is a very long message that should be truncated for preview'
  const preview = truncateMessage(longMessage, 30)
  console.log(preview) // "This is a very long message..."

  // Short messages remain unchanged
  const shortMessage = 'Hi!'
  const shortPreview = truncateMessage(shortMessage)
  console.log(shortPreview) // "Hi!"
}

// ============================================
// Example 7: Complete flow - Starting a chat
// ============================================
function exampleCompleteFlow() {
  // Step 1: Get current user info
  const currentUser: User = {
    userId: 'user-123',
    username: 'alice',
    email: 'alice@example.com',
    firstName: 'Alice',
    lastName: 'Smith',
    phoneNumber: '1234567890',
    avatar: 'https://example.com/alice.jpg',
  }

  // Step 2: Get other user info (from props, API, etc.)
  const otherUser: User = {
    userId: 'user-456',
    username: 'bob',
    email: 'bob@example.com',
    firstName: 'Bob',
    lastName: 'Jones',
    phoneNumber: '9876543210',
    avatar: 'https://example.com/bob.jpg',
  }

  // Step 3: Generate conversation ID
  const conversationId = generateConversationId(
    currentUser.userId,
    otherUser.userId
  )
  console.log('Conversation ID:', conversationId)

  // Step 4: Prepare conversation data for creation
  const conversationData = {
    id: conversationId,
    participant_1_id: currentUser.userId,
    participant_1_name: formatUserName(currentUser),
    participant_1_avatar: currentUser.avatar || null,
    participant_2_id: otherUser.userId,
    participant_2_name: formatUserName(otherUser),
    participant_2_avatar: otherUser.avatar || null,
    is_anonymous: false,
  }

  console.log('Ready to create conversation:', conversationData)

  // Step 5: Use with ChatService
  // await chatService.getOrCreateConversation(conversationId, conversationData)
}

// ============================================
// Example 8: Anonymous user flow
// ============================================
function exampleAnonymousFlow() {
  // Step 1: Get or create anonymous user
  const anonUser = getOrCreateAnonymousUser()
  console.log('Anonymous user:', anonUser)

  // Step 2: Anonymous chatting with authenticated user
  const authenticatedUserId = 'user-456'
  const conversationId = generateAnonymousConversationId(authenticatedUserId)

  // Step 3: Prepare message data
  const messageData = {
    conversation_id: conversationId,
    sender_id: null, // null for anonymous
    sender_name: anonUser.name,
    sender_avatar: null,
    content: 'Hello, I need help!',
    message_type: 'text' as const,
  }

  console.log('Anonymous message:', messageData)

  // Step 4: User can update their guest name
  const updatedUser = updateAnonymousUser({ name: 'Visitor John' })
  console.log('Updated anonymous user:', updatedUser)

  // Step 5: On session end, clear anonymous data
  clearAnonymousUser()
}

export {
  exampleCreateAuthConversation,
  exampleCreateAnonymousConversation,
  exampleAnonymousUserManagement,
  exampleWorkingWithConversations,
  exampleFormattingUserInfo,
  exampleFormattingDatesAndMessages,
  exampleCompleteFlow,
  exampleAnonymousFlow,
}
