import { useState } from 'react'
import { MessageCircle, X, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ChatDialog } from '@/components/chat/chat-dialog'
import { useAuth } from '@/providers/AuthProvider'
import { getOrCreateAnonymousUser } from '@/utils/chatHelpers'
import { useTranslation } from 'react-i18next'

export function ChatWidget() {
  const { isAuthenticated, userData } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const { t } = useTranslation()

  // Get user info (authenticated or anonymous)
  const getUserInfo = () => {
    if (isAuthenticated && userData) {
      return {
        id: userData.userId,
        name:
          `${userData.firstName || ''} ${userData.lastName || ''}`.trim() ||
          userData.username,
        avatar: userData.avatar || null,
      }
    }

    const anonUser = getOrCreateAnonymousUser()
    return {
      id: null,
      name: anonUser.name,
      avatar: null,
    }
  }

  const userInfo = getUserInfo()

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className={cn(
            'fixed bottom-6 right-6 z-[999]',
            'h-14 w-14 rounded-full shadow-lg',
            'hover:scale-110 transition-transform duration-200',
            'bg-gradient-to-br from-[#5943e3] to-[#ff710b]',
            'text-white border-0'
          )}
          aria-label={t('chat.openChat')}
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Dialog */}
      {isOpen && (
        <div
          className={cn(
            'fixed z-[999] transition-all duration-300',
            'md:bottom-6 md:right-6 md:w-[400px] md:h-[600px] md:rounded-lg',
            'max-md:bottom-4 max-md:right-4 max-md:w-[calc(100vw-2rem)] max-md:h-[500px] max-md:max-w-[400px] max-md:rounded-lg',
            'bg-background border shadow-2xl',
            'flex flex-col',
            isMinimized && 'md:h-14'
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-[#5943e3] to-[#4634c0] text-white rounded-t-lg">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <h3 className="text-lg font-bold tracking-wide">
                {isAuthenticated ? t('chat.messages') : t('chat.chatWithUs')}
              </h3>
            </div>

            <div className="flex items-center gap-1">
              {/* Minimize button (desktop only) */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMinimized(!isMinimized)}
                className="hidden md:flex h-8 w-8 text-white hover:bg-white/20"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>

              {/* Close button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          {!isMinimized && (
            <ChatDialog
              currentUserId={userInfo.id}
              currentUserName={userInfo.name}
              currentUserAvatar={userInfo.avatar}
              isAuthenticated={isAuthenticated}
            />
          )}
        </div>
      )}
    </>
  )
}
