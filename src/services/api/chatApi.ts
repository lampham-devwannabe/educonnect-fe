import chatAxios from '@/services/chatAxios'
import axios from '@/services/axios'
import type { Message } from '@/models/message'
import type { Tag } from '@/models/tag'
import { BOT_ID, BOT_NAME } from '@/utils/chatHelpers'

export interface StudentContext {
  student_id: string
  name?: string | null
  preferredTeachingStyles?: string[] | null
}

/**
 * Message format expected by the chat API
 */
export interface ChatApiMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatRequest {
  message: string
  conversation_id: string
  history?: ChatApiMessage[]
  student_context?: StudentContext | null
}

/**
 * Transform Supabase messages to chat API message format
 * Converts messages with sender_id/sender_name to role-based format
 * In bot conversations, messages are either from the bot (assistant) or the user
 */
export function transformMessagesToChatFormat(
  messages: Message[]
): ChatApiMessage[] {
  return messages.map(msg => {
    // Determine role based on sender
    // Bot messages: sender_id === "bot" or sender_name === "Educonnect Assistant"
    const isBot = msg.sender_id === BOT_ID || msg.sender_name === BOT_NAME

    // Map to role: "user" or "assistant"
    // If it's a bot message -> "assistant", otherwise -> "user"
    const role: 'user' | 'assistant' = isBot ? 'assistant' : 'user'

    return {
      role,
      content: msg.content,
    }
  })
}

export interface ChatResponse {
  code: number
  message?: string
  result?: any
}

/**
 * Send a message to the AI chat API
 * Uses a separate axios instance with potentially different base URL
 */
export async function sendChatMessage(
  request: ChatRequest
): Promise<ChatResponse> {
  try {
    const response = await chatAxios.post('/chat', request)
    return response.data
  } catch (error) {
    console.error('Error sending chat message:', error)
    throw error
  }
}

/**
 * Fetch student preferred tags
 */
export async function getStudentPreferredTags(): Promise<Tag[]> {
  try {
    const response = await axios.get('/students/preferred-tags')
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result as Tag[]
    }
    return []
  } catch (error) {
    console.error('Error fetching preferred tags:', error)
    return []
  }
}

