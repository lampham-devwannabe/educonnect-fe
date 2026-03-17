import { cn } from '@/lib/utils'
import type { Message } from '@/models/message'
import { formatMessageTime } from '@/utils/chatHelpers'

interface ChatMessageItemProps {
  message: Message
  isOwnMessage: boolean
  showHeader: boolean
}

/**
 * Get initials from a name
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

export const ChatMessageItem = ({
  message,
  isOwnMessage,
  showHeader,
}: ChatMessageItemProps) => {
  const avatarUrl = message.sender_avatar
  const initials = getInitials(message.sender_name)

  return (
    <div
      className={cn('flex mt-2 gap-2', {
        'justify-end': isOwnMessage,
        'justify-start': !isOwnMessage,
      })}
    >
      {/* Avatar - show on left for other users */}
      {!isOwnMessage && (
        <div className="flex-shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={message.sender_name}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
              {initials}
            </div>
          )}
        </div>
      )}

      {/* Message content */}
      <div
        className={cn('max-w-[75%] w-fit flex flex-col gap-1', {
          'items-end': isOwnMessage,
        })}
      >
        {showHeader && (
          <div
            className={cn('flex items-center gap-2 text-xs px-3', {
              'justify-end flex-row-reverse': isOwnMessage,
            })}
          >
            <span className={'font-medium'}>{message.sender_name}</span>
            <span className="text-foreground/50 text-xs">
              {formatMessageTime(message.created_at)}
            </span>
          </div>
        )}
        <div
          className={cn(
            'py-2 px-3 rounded-xl text-sm w-fit',
            isOwnMessage
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-foreground'
          )}
        >
          {message.content}
        </div>
      </div>

      {/* Avatar - show on right for own messages */}
      {isOwnMessage && (
        <div className="flex-shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={message.sender_name}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
              {initials}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
