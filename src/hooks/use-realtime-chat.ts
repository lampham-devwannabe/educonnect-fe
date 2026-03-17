import { createClient } from '@/lib/supabase/client'
import { useCallback, useEffect, useState } from 'react'
import type { Message } from '@/models/message'

interface UseRealtimeChatProps {
  roomName: string
  username: string
}

const EVENT_MESSAGE_TYPE = 'message'

export function useRealtimeChat({ roomName, username }: UseRealtimeChatProps) {
  const supabase = createClient()
  const [messages, setMessages] = useState<Message[]>([])
  const [channel, setChannel] = useState<ReturnType<
    typeof supabase.channel
  > | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const newChannel = supabase.channel(roomName)

    newChannel
      .on(
        'broadcast',
        { event: EVENT_MESSAGE_TYPE },
        (payload: { payload: Message }) => {
          setMessages(current => [...current, payload.payload as Message])
        }
      )
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
        } else {
          setIsConnected(false)
        }
      })

    setChannel(newChannel)

    return () => {
      supabase.removeChannel(newChannel)
    }
  }, [roomName, username, supabase])

  const sendMessage = useCallback(
    async (content: string) => {
      if (!channel || !isConnected) return

      // Generate a temporary number ID for real-time messages
      // This will be replaced with the actual database ID when the message is persisted
      const tempId = Date.now() + Math.floor(Math.random() * 1000)

      const message: Message = {
        id: tempId,
        conversation_id: roomName,
        sender_id: null, // Will be set by the actual chat service
        sender_name: username,
        sender_avatar: null,
        content,
        message_type: 'text',
        created_at: new Date().toISOString(),
        is_deleted: false,
      }

      // Update local state immediately for the sender
      setMessages(current => [...current, message])

      await channel.send({
        type: 'broadcast',
        event: EVENT_MESSAGE_TYPE,
        payload: message,
      })
    },
    [channel, isConnected, username, roomName]
  )

  return { messages, sendMessage, isConnected }
}
