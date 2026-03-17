import { createClient } from '@/lib/supabase/client'
import type {
  Message,
  MessageInsert,
  CreateMessagePayload,
} from '@/models/message'
import type {
  Conversation,
  CreateConversationPayload,
} from '@/models/conversation'

export class ChatService {
  private supabase = createClient()

  /**
   * Get or create a conversation between two users
   *
   * @param conversationId - The conversation ID
   * @param payload - Conversation creation data
   * @returns The conversation object
   */
  async getOrCreateConversation(
    conversationId: string,
    payload: CreateConversationPayload
  ): Promise<Conversation | null> {
    try {
      // First, try to get existing conversation
      const { data: existing, error: fetchError } = await this.supabase
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .single()

      if (existing && !fetchError) {
        return existing as Conversation
      }

      // If doesn't exist, create new conversation
      const { data: newConversation, error: insertError } = await this.supabase
        .from('conversations')
        .insert({
          id: payload.id,
          participant_1_id: payload.participant_1_id,
          participant_1_name: payload.participant_1_name,
          participant_1_avatar: payload.participant_1_avatar,
          participant_2_id: payload.participant_2_id,
          participant_2_name: payload.participant_2_name,
          participant_2_avatar: payload.participant_2_avatar,
          is_anonymous: payload.is_anonymous || false,
        })
        .select()
        .single()

      if (insertError) {
        console.error('Error creating conversation:', insertError)
        return null
      }

      return newConversation as Conversation
    } catch (error) {
      console.error('Error in getOrCreateConversation:', error)
      return null
    }
  }

  /**
   * Get all conversations for a user
   *
   * Fetches all conversations where the user is either participant_1 or participant_2
   * This ensures we get all conversations the user is part of, regardless of
   * which participant field contains their ID
   *
   * @param userId - The user ID
   * @returns Array of conversations sorted by last message time (most recent first)
   */
  async getUserConversations(userId: string): Promise<Conversation[]> {
    try {
      const { data, error } = await this.supabase
        .from('conversations')
        .select('*')
        // Get conversations where user is EITHER participant_1 OR participant_2
        .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Error fetching conversations:', error)
        return []
      }

      return (data as Conversation[]) || []
    } catch (error) {
      console.error('Error in getUserConversations:', error)
      return []
    }
  }

  /**
   * Get messages for a conversation
   *
   * @param conversationId - The conversation ID
   * @param limit - Maximum number of messages to fetch (default: 50)
   * @param offset - Number of messages to skip (default: 0)
   * @returns Array of messages sorted by creation time
   */
  async getConversationMessages(
    conversationId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<Message[]> {
    try {
      const { data, error } = await this.supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true })
        .range(offset, offset + limit - 1)

      if (error) {
        console.error('Error fetching messages:', error)
        return []
      }

      return (data as Message[]) || []
    } catch (error) {
      console.error('Error in getConversationMessages:', error)
      return []
    }
  }

  /**
   * Send a message and update conversation
   *
   * @param payload - Message data
   * @returns The created message or null if error
   */
  async sendMessage(payload: CreateMessagePayload): Promise<Message | null> {
    try {
      // Insert message
      const messageData: MessageInsert = {
        conversation_id: payload.conversation_id,
        sender_id: payload.sender_id,
        sender_name: payload.sender_name,
        sender_avatar: payload.sender_avatar,
        content: payload.content,
        message_type: payload.message_type || 'text',
      }

      const { data: message, error: messageError } = await this.supabase
        .from('messages')
        .insert(messageData)
        .select()
        .single()

      if (messageError) {
        console.error('Error sending message:', messageError)
        return null
      }

      // Update conversation's last message
      await this.updateConversationLastMessage(
        payload.conversation_id,
        payload.content,
        new Date().toISOString()
      )

      return message as Message
    } catch (error) {
      console.error('Error in sendMessage:', error)
      return null
    }
  }

  /**
   * Update conversation's last message info
   *
   * @param conversationId - The conversation ID
   * @param content - Last message content
   * @param timestamp - Last message timestamp
   */
  async updateConversationLastMessage(
    conversationId: string,
    content: string,
    timestamp: string
  ): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('conversations')
        .update({
          last_message_content: content,
          last_message_at: timestamp,
          updated_at: timestamp,
        })
        .eq('id', conversationId)

      if (error) {
        console.error('Error updating conversation:', error)
      }
    } catch (error) {
      console.error('Error in updateConversationLastMessage:', error)
    }
  }

  /**
   * Delete a message (soft delete)
   *
   * @param messageId - The message ID
   */
  async deleteMessage(messageId: number): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('messages')
        .update({ is_deleted: true })
        .eq('id', messageId)

      if (error) {
        console.error('Error deleting message:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in deleteMessage:', error)
      return false
    }
  }

  /**
   * Get a specific conversation by ID
   *
   * @param conversationId - The conversation ID
   * @returns The conversation or null if not found
   */
  async getConversation(conversationId: string): Promise<Conversation | null> {
    try {
      const { data, error } = await this.supabase
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .single()

      if (error) {
        console.error('Error fetching conversation:', error)
        return null
      }

      return data as Conversation
    } catch (error) {
      console.error('Error in getConversation:', error)
      return null
    }
  }

  /**
   * Search messages by content
   *
   * @param conversationId - The conversation ID
   * @param searchQuery - Search query string
   * @returns Array of matching messages
   */
  async searchMessages(
    conversationId: string,
    searchQuery: string
  ): Promise<Message[]> {
    try {
      const { data, error } = await this.supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .ilike('content', `%${searchQuery}%`)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) {
        console.error('Error searching messages:', error)
        return []
      }

      return (data as Message[]) || []
    } catch (error) {
      console.error('Error in searchMessages:', error)
      return []
    }
  }
}

// Export singleton instance
export const chatService = new ChatService()
