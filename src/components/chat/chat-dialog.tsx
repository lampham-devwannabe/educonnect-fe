import { useState } from 'react'
import { ArrowLeft, Search, Bot } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useConversations } from '@/hooks/use-conversations'
import { ConversationList } from './conversation-list'
import { ChatWindow } from './chat-window'
import { AnonymousWelcome } from './anonymous-welcome'
import { useTranslation } from 'react-i18next'
import {
  generateAIConversationId,
  BOT_ID,
  BOT_NAME,
  BOT_AVATAR,
  isBotParticipant,
  isAIConversation,
} from '@/utils/chatHelpers'
import { chatService } from '@/services/chatService'

interface ChatDialogProps {
  currentUserId: string | null
  currentUserName: string
  currentUserAvatar: string | null
  isAuthenticated: boolean
}

export function ChatDialog({
  currentUserId,
  currentUserName,
  currentUserAvatar,
  isAuthenticated,
}: ChatDialogProps) {
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isStartingAIChat, setIsStartingAIChat] = useState(false)
  const { t } = useTranslation()

  // Load conversations (only for authenticated users)
  const { conversations, isLoading, refresh } = useConversations({
    userId: currentUserId || '',
    enabled: isAuthenticated && !!currentUserId,
  })

  // Separate AI conversations from regular conversations
  const aiConversations = conversations.filter(
    conv =>
      isBotParticipant(conv.participant_1_id) ||
      isBotParticipant(conv.participant_2_id)
  )
  const regularConversations = conversations.filter(
    conv =>
      !isBotParticipant(conv.participant_1_id) &&
      !isBotParticipant(conv.participant_2_id)
  )

  // Filter conversations by search
  const filteredRegularConversations = regularConversations.filter(conv => {
    const otherParticipant =
      conv.participant_1_id === currentUserId
        ? conv.participant_2_name
        : conv.participant_1_name
    return otherParticipant.toLowerCase().includes(searchQuery.toLowerCase())
  })

  const handleStartAIChat = async () => {
    setIsStartingAIChat(true)
    try {
      // For anonymous users, use null; for authenticated users, use currentUserId
      const userId = currentUserId || null
      const conversationId = generateAIConversationId(userId)

      // Check if AI conversation already exists (only for authenticated users)
      if (isAuthenticated && currentUserId) {
        const existingConv = aiConversations.find(c => c.id === conversationId)
        if (existingConv) {
          setSelectedConversationId(conversationId)
          setIsStartingAIChat(false)
          return
        }
      }

      // Create conversation with bot
      await chatService.getOrCreateConversation(conversationId, {
        id: conversationId,
        participant_1_id: userId,
        participant_1_name: currentUserName,
        participant_1_avatar: currentUserAvatar,
        participant_2_id: BOT_ID,
        participant_2_name: BOT_NAME,
        participant_2_avatar: BOT_AVATAR,
        is_anonymous: !isAuthenticated,
      })

      // Refresh conversations list (only for authenticated users)
      if (isAuthenticated && currentUserId) {
        await refresh()
      }
      setSelectedConversationId(conversationId)
    } catch (error) {
      // Error is handled silently, user can try again
    } finally {
      setIsStartingAIChat(false)
    }
  }

  // Chat window view (when conversation is selected) - check this FIRST for both authenticated and anonymous users
  if (selectedConversationId) {
    // For authenticated users, try to find conversation in list
    // For anonymous users, we'll just show the bot name
    const selectedConversation = isAuthenticated
      ? conversations.find(c => c.id === selectedConversationId)
      : null

    // Determine the other participant name
    let otherParticipantName = BOT_NAME // Default to bot name
    if (selectedConversation) {
      // For authenticated users, get the other participant
      if (selectedConversation.participant_1_id === currentUserId) {
        otherParticipantName = selectedConversation.participant_2_name
      } else {
        otherParticipantName = selectedConversation.participant_1_name
      }
    } else if (isAIConversation(selectedConversationId)) {
      // For anonymous AI chats, always show bot name
      otherParticipantName = BOT_NAME
    }

    return (
      <div className="flex flex-col h-5/6">
        {/* Back button */}
        <div className="flex items-center gap-2 p-3 border-b flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedConversationId(null)}
            className="h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">{otherParticipantName}</h4>
          </div>
        </div>

        {/* Chat window - takes remaining height */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <ChatWindow
            conversationId={selectedConversationId}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatar={currentUserAvatar}
          />
        </div>
      </div>
    )
  }

  // Anonymous user view (only show if no conversation is selected)
  if (!isAuthenticated) {
    return (
      <AnonymousWelcome
        currentUserName={currentUserName}
        onStartChat={conversationId =>
          setSelectedConversationId(conversationId)
        }
      />
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="p-3 border-b space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('chat.searchPlaceholder')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {/* Start AI Chat button */}
        <Button
          onClick={handleStartAIChat}
          disabled={isStartingAIChat}
          variant="outline"
          className="w-full justify-start gap-2"
        >
          <Bot className="h-4 w-4" />
          {isStartingAIChat
            ? t('chat.starting') || 'Starting...'
            : t('chat.startAIChat') || 'Start AI Chat'}
        </Button>
      </div>

      {/* AI Conversations */}
      {aiConversations.length > 0 && (
        <div className="px-3 pt-3 pb-1">
          <p className="text-xs font-semibold text-muted-foreground mb-2">
            {t('chat.aiChats') || 'AI Chats'}
          </p>
          <ConversationList
            conversations={aiConversations}
            currentUserId={currentUserId}
            onSelectConversation={setSelectedConversationId}
          />
        </div>
      )}

      {/* Regular Conversations */}
      <div className="flex-1 min-h-0 flex flex-col">
        {aiConversations.length > 0 && (
          <div className="px-3 pt-3 pb-1">
            <p className="text-xs font-semibold text-muted-foreground mb-2">
              {t('chat.conversations') || 'Conversations'}
            </p>
          </div>
        )}
        <ScrollArea className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-sm text-muted-foreground">
                {t('chat.loadingConversations')}
              </div>
            </div>
          ) : filteredRegularConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center p-4">
              <p className="text-sm text-muted-foreground">
                {searchQuery
                  ? t('chat.noConversationsFound')
                  : t('chat.noConversationsYet')}
              </p>
              {!searchQuery && (
                <p className="text-xs text-muted-foreground mt-1">
                  {t('chat.startNewConversation')}
                </p>
              )}
            </div>
          ) : (
            <ConversationList
              conversations={filteredRegularConversations}
              currentUserId={currentUserId}
              onSelectConversation={setSelectedConversationId}
            />
          )}
        </ScrollArea>
      </div>
    </div>
  )
}
