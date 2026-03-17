import { createClient } from '@/lib/supabase/client'
import { chatService } from '@/services/chatService'
import type { Conversation } from '@/models/conversation'
import { useCallback, useEffect, useState } from 'react'

interface UseConversationsProps {
  userId: string
  enabled?: boolean
}

export function useConversations({
  userId,
  enabled = true,
}: UseConversationsProps) {
  const supabase = createClient()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load conversations
  const loadConversations = useCallback(async () => {
    if (!enabled) return

    setIsLoading(true)
    const data = await chatService.getUserConversations(userId)
    setConversations(data)
    setIsLoading(false)
  }, [userId, enabled])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // Subscribe to realtime updates for conversations
  useEffect(() => {
    if (!enabled) return

    // Subscribe to changes where user is participant_1
    const channel1 = supabase
      .channel(`user_conversations_p1:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `participant_1_id=eq.${userId}`,
        },
        () => {
          loadConversations()
        }
      )
      .subscribe()

    // Subscribe to changes where user is participant_2
    const channel2 = supabase
      .channel(`user_conversations_p2:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `participant_2_id=eq.${userId}`,
        },
        () => {
          loadConversations()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel1)
      supabase.removeChannel(channel2)
    }
  }, [userId, supabase, enabled, loadConversations])

  return {
    conversations,
    isLoading,
    refresh: loadConversations,
  }
}
