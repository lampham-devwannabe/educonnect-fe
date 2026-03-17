import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send, Loader2 } from 'lucide-react'
import { useChat } from '@/hooks/use-chat'
import { useChatScroll } from '@/hooks/use-chat-scroll'
import { ChatMessageItem } from './chat-message'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/providers/AuthProvider'
import { roles } from '@/constants/const'

interface ChatWindowProps {
  conversationId: string
  currentUserId: string | null
  currentUserName: string
  currentUserAvatar: string | null
}

export function ChatWindow({
  conversationId,
  currentUserId,
  currentUserName,
  currentUserAvatar,
}: ChatWindowProps) {
  const [newMessage, setNewMessage] = useState('')
  const { containerRef, scrollToBottom } = useChatScroll()
  const { t } = useTranslation()
  const { userData } = useAuth()

  // Check if user is a student
  const isStudent = userData?.roleName?.toLowerCase() === roles.STUDENT.toLowerCase()

  const { messages, sendMessage, isLoading, isConnected, isSending } = useChat({
    conversationId,
    currentUserId,
    currentUserName,
    currentUserAvatar,
    isStudent,
  })

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending) return

    await sendMessage(newMessage)
    setNewMessage('')
  }

  return (
    <div className="flex flex-col h-full max-h-full overflow-hidden">
      {/* Connection status */}
      {!isConnected && !isLoading && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-xs text-center py-1 px-2 flex-shrink-0">
          {t('chat.reconnecting')}
        </div>
      )}

      {/* Messages - scrollable area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 "
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-sm text-muted-foreground">
              <p>{t('chat.noMessagesYet')}</p>
              <p className="text-xs mt-1">{t('chat.startConversation')}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((message, index) => {
              const prevMessage = index > 0 ? messages[index - 1] : null
              const showHeader =
                !prevMessage || prevMessage.sender_id !== message.sender_id

              return (
                <div
                  key={message.id}
                  className="animate-in fade-in slide-in-from-bottom-2 duration-300"
                >
                  <ChatMessageItem
                    message={message}
                    isOwnMessage={message.sender_id === currentUserId}
                    showHeader={showHeader}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Input - fixed at bottom */}
      <form
        onSubmit={handleSendMessage}
        className="flex w-full gap-2 border-t border-border p-3 bg-background flex-shrink-0"
      >
        <Input
          className={cn(
            'rounded-full bg-muted text-sm transition-all duration-200',
            newMessage.trim() ? 'flex-1' : 'w-full'
          )}
          type="text"
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder={t('chat.typeMessage')}
          disabled={!isConnected || isSending}
        />
        {newMessage.trim() && (
          <Button
            className="rounded-full h-10 w-10 p-0 animate-in fade-in slide-in-from-right-2 duration-200"
            type="submit"
            disabled={!isConnected || isSending}
            size="icon"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        )}
      </form>
    </div>
  )
}
