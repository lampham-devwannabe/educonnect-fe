export interface Message {
  id: number
  conversation_id: string
  sender_id: string | null // null for anonymous users
  sender_name: string
  sender_avatar: string | null
  content: string
  message_type: 'text'
  created_at: string
  is_deleted: boolean
}

export interface CreateMessagePayload {
  conversation_id: string
  sender_id: string | null
  sender_name: string
  sender_avatar: string | null
  content: string
  message_type?: 'text'
}

export interface MessageInsert {
  conversation_id: string
  sender_id: string | null
  sender_name: string
  sender_avatar: string | null
  content: string
  message_type: string
}
