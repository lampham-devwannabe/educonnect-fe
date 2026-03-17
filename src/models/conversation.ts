export interface Conversation {
  id: string // conversation_id
  participant_1_id: string | null
  participant_1_name: string
  participant_1_avatar: string | null
  participant_2_id: string | null
  participant_2_name: string
  participant_2_avatar: string | null
  last_message_content: string | null
  last_message_at: string | null
  created_at: string
  updated_at: string
  is_anonymous: boolean
}

export interface ConversationParticipant {
  id: string | null
  name: string
  avatar: string | null
}

export interface CreateConversationPayload {
  id: string
  participant_1_id: string | null
  participant_1_name: string
  participant_1_avatar: string | null
  participant_2_id: string | null
  participant_2_name: string
  participant_2_avatar: string | null
  is_anonymous?: boolean
}

export interface ConversationWithOtherUser extends Conversation {
  other_user: ConversationParticipant
  unread_count?: number
}
