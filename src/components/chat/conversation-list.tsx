import type { Conversation } from '@/models/conversation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import {
  formatConversationDate,
  truncateMessage,
  getOtherParticipant,
} from '@/utils/chatHelpers'

interface ConversationListProps {
  conversations: Conversation[]
  currentUserId: string | null
  onSelectConversation: (conversationId: string) => void
}

export function ConversationList({
  conversations,
  currentUserId,
  onSelectConversation,
}: ConversationListProps) {
  return (
    <div className="divide-y">
      {conversations.map(conversation => {
        const otherUser = getOtherParticipant(conversation, currentUserId)
        const isUnread = false // TODO: Implement unread logic

        return (
          <button
            key={conversation.id}
            onClick={() => onSelectConversation(conversation.id)}
            className={cn(
              'w-full flex items-start gap-3 p-3 hover:bg-muted/50 transition-colors text-left',
              isUnread && 'bg-muted/30'
            )}
          >
            {/* Avatar */}
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarImage
                src={otherUser.avatar || undefined}
                alt={otherUser.name}
              />
              <AvatarFallback className="text-xs">
                {otherUser.name
                  .split(' ')
                  .map(n => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <h4
                  className={cn(
                    'font-medium text-sm truncate',
                    isUnread && 'font-semibold'
                  )}
                >
                  {otherUser.name}
                </h4>
                {conversation.last_message_at && (
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {formatConversationDate(conversation.last_message_at)}
                  </span>
                )}
              </div>

              {conversation.last_message_content && (
                <p
                  className={cn(
                    'text-sm text-muted-foreground truncate',
                    isUnread && 'font-medium text-foreground'
                  )}
                >
                  {truncateMessage(conversation.last_message_content, 40)}
                </p>
              )}
            </div>

            {/* Unread indicator */}
            {isUnread && (
              <div className="flex-shrink-0 h-2 w-2 rounded-full bg-primary mt-2" />
            )}
          </button>
        )
      })}
    </div>
  )
}
