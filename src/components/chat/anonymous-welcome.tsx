import { MessageCircle, LogIn, Bot } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { generateAIConversationId, BOT_ID, BOT_NAME, BOT_AVATAR } from '@/utils/chatHelpers'
import { chatService } from '@/services/chatService'
import { getOrCreateAnonymousUser } from '@/utils/chatHelpers'

interface AnonymousWelcomeProps {
  currentUserName: string
  onStartChat: (conversationId: string) => void
}

export function AnonymousWelcome({ onStartChat }: AnonymousWelcomeProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [isStarting, setIsStarting] = useState(false)

  const handleLoginClick = () => {
    navigate('/login')
  }

  const handleStartAIChat = async () => {
    setIsStarting(true)
    try {
      const anonUser = getOrCreateAnonymousUser()
      const conversationId = generateAIConversationId(null)

      // Create conversation with bot
      await chatService.getOrCreateConversation(conversationId, {
        id: conversationId,
        participant_1_id: null, // Anonymous user
        participant_1_name: anonUser.name,
        participant_1_avatar: null,
        participant_2_id: BOT_ID,
        participant_2_name: BOT_NAME,
        participant_2_avatar: BOT_AVATAR,
        is_anonymous: true,
      })

      onStartChat(conversationId)
    } catch (error) {
      // Error is handled silently, user can try again
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center">
      <div className="mb-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#5943e3]/10 to-[#ff710b]/10 mb-6">
          <Bot className="h-10 w-10 text-[#5943e3]" />
        </div>
        <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-[#5943e3] to-[#ff710b] bg-clip-text text-transparent">
          {t('chat.chatWithAI') || 'Chat with AI Assistant'}
        </h3>
        <p className="text-sm text-muted-foreground mb-2">
          {t('chat.aiChatDescription') || 'Get instant help from our AI assistant'}
        </p>
        <p className="text-xs text-muted-foreground">
          {t('chat.signInForMore') || 'Sign in for personalized recommendations'}
        </p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        {/* Start AI Chat button */}
        <Button
          onClick={handleStartAIChat}
          disabled={isStarting}
          className="w-full bg-gradient-to-r from-[#5943e3] to-[#4634c0] hover:from-[#4634c0] hover:to-[#5943e3] text-white font-semibold"
        >
          <Bot className="h-4 w-4 mr-2" />
          {isStarting ? (t('chat.starting') || 'Starting...') : (t('chat.startAIChat') || 'Start AI Chat')}
        </Button>

        {/* Login button */}
        <Button
          onClick={handleLoginClick}
          variant="outline"
          className="w-full"
        >
          <LogIn className="h-4 w-4 mr-2" />
          {t('chat.signInToChat')}
        </Button>

        {/* Benefits list */}
        <div className="mt-6 pt-6 border-t">
          <p className="text-xs font-semibold text-muted-foreground mb-3">
            {t('chat.whySignIn')}
          </p>
          <ul className="text-xs text-muted-foreground space-y-2 text-left">
            <li className="flex items-start gap-2">
              <MessageCircle className="h-3 w-3 mt-0.5 text-[#5943e3] flex-shrink-0" />
              <span>{t('chat.accessHistory')}</span>
            </li>
            <li className="flex items-start gap-2">
              <MessageCircle className="h-3 w-3 mt-0.5 text-[#5943e3] flex-shrink-0" />
              <span>{t('chat.personalizedSupport')}</span>
            </li>
            <li className="flex items-start gap-2">
              <MessageCircle className="h-3 w-3 mt-0.5 text-[#5943e3] flex-shrink-0" />
              <span>{t('chat.connectMentors')}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
