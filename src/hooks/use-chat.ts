import { createClient } from '@/lib/supabase/client'
import { chatService } from '@/services/chatService'
import type { Message } from '@/models/message'
import { useCallback, useEffect, useState } from 'react'
import { isAIConversation, isBotParticipant } from '@/utils/chatHelpers'
import { sendChatMessage, transformMessagesToChatFormat } from '@/services/api/chatApi'
import { useStudentPreferences } from './use-student-preferences'
import { useAuth } from '@/providers/AuthProvider'

interface UseChatProps {
  conversationId: string
  currentUserId: string | null // null for anonymous
  currentUserName: string
  currentUserAvatar: string | null
  enabled?: boolean
  isStudent?: boolean // Whether current user is a student
}

export function useChat({
  conversationId,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  enabled = true,
  isStudent = false,
}: UseChatProps) {
  const supabase = createClient()
  const { userData } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [conversation, setConversation] = useState<any>(null)

  // Check if this is an AI conversation
  const isAIChat = isAIConversation(conversationId)

  // Fetch student preferences if authenticated student
  const { preferredTeachingStyles } = useStudentPreferences(
    enabled && isStudent && !!currentUserId
  )

  // Load conversation and initial messages from database
  useEffect(() => {
    if (!enabled) return

    const loadData = async () => {
      setIsLoading(true)
      
      // Load conversation to check if it's AI chat
      const conv = await chatService.getConversation(conversationId)
      setConversation(conv)
      
      // Load messages
      const initialMessages = await chatService.getConversationMessages(
        conversationId,
        50,
        0
      )
      setMessages(initialMessages)
      setIsLoading(false)
    }

    loadData()
  }, [conversationId, enabled])

  // Subscribe to realtime updates
  useEffect(() => {
    if (!enabled) return

    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        payload => {
          const newMessage = payload.new as Message

          // Avoid duplicates - check by ID or by content+timestamp+sender
          setMessages(current => {
            // Check if message already exists by ID
            const existsById = current.some(m => m.id === newMessage.id)
            if (existsById) {
              return current
            }

            // Also check by content + timestamp + sender (for messages just sent)
            const existsByContent = current.some(
              m =>
                m.content === newMessage.content &&
                m.sender_id === newMessage.sender_id &&
                Math.abs(
                  new Date(m.created_at).getTime() -
                    new Date(newMessage.created_at).getTime()
                ) < 1000
            )
            if (existsByContent) {
              return current
            }

            return [...current, newMessage]
          })
        }
      )
      .subscribe(status => {
        setIsConnected(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId, supabase, enabled])

  // Send message
  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isSending) return

      setIsSending(true)

      try {
        // Always save message to Supabase first
        await chatService.sendMessage({
          conversation_id: conversationId,
          sender_id: currentUserId,
          sender_name: currentUserName,
          sender_avatar: currentUserAvatar,
          content: content.trim(),
          message_type: 'text',
        })

        // If this is an AI chat, also send to chat API
        const isBotChat = isAIChat || (conversation && (
          isBotParticipant(conversation.participant_1_id) ||
          isBotParticipant(conversation.participant_2_id)
        ))

        if (isBotChat) {
          try {
            // Get recent messages for history (last 4-5 messages)
            const recentMessages = messages.slice(-5)
            
            // Transform messages to chat API format (role + content)
            const chatHistory = recentMessages.length > 0
              ? transformMessagesToChatFormat(recentMessages)
              : undefined
            
            // Prepare student context if authenticated student
            const studentContext = isStudent && currentUserId && userData
              ? {
                  student_id: currentUserId,
                  name: currentUserName,
                  preferredTeachingStyles: preferredTeachingStyles.length > 0 
                    ? preferredTeachingStyles 
                    : undefined,
                }
              : null

            // Send to AI chat API
            await sendChatMessage({
              message: content.trim(),
              conversation_id: conversationId,
              history: chatHistory,
              student_context: studentContext,
            })
          } catch (apiError) {
            // Error sending to AI chat API - message is already saved to Supabase
            // User will still see their message, bot response may be delayed
          }
        }
      } catch (error) {
        // Error sending message - will be handled by UI
      } finally {
        setIsSending(false)
      }
    },
    [
      conversationId,
      currentUserId,
      currentUserName,
      currentUserAvatar,
      isSending,
      isAIChat,
      conversation,
      messages,
      isStudent,
      userData,
      preferredTeachingStyles,
    ]
  )

  // Load more messages (pagination)
  const loadMoreMessages = useCallback(async () => {
    const offset = messages.length
    const olderMessages = await chatService.getConversationMessages(
      conversationId,
      20,
      offset
    )

    if (olderMessages.length > 0) {
      setMessages(current => [...olderMessages, ...current])
    }

    return olderMessages.length
  }, [conversationId, messages.length])

  return {
    messages,
    sendMessage,
    loadMoreMessages,
    isLoading,
    isConnected,
    isSending,
  }
}
