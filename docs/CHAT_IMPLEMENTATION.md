# Chat Implementation Guide

## Overview

This document outlines the 1-1 chat implementation using Supabase Realtime with support for both authenticated and anonymous users.

## Architecture

### Database Schema

#### Tables

1. **messages** - Stores all chat messages
2. **conversations** - Tracks conversation metadata and participants

See the SQL schema below for complete table definitions.

### Key Features

- ✅ Real-time messaging using Supabase Realtime
- ✅ 1-1 chat between authenticated users
- ✅ Anonymous user support
- ✅ Message persistence
- ✅ Conversation history
- ✅ Message search
- ✅ Soft delete for messages

## Database Schema

### SQL Script

Run this SQL in your Supabase SQL Editor:

```sql
-- Messages table (stores all messages)
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  sender_id TEXT,  -- Your userId (can be null for anonymous)
  sender_name TEXT NOT NULL,
  sender_avatar TEXT,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  is_deleted BOOLEAN DEFAULT FALSE
);

-- Conversations table (tracks conversation metadata)
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  participant_1_id TEXT,
  participant_1_name TEXT NOT NULL,
  participant_1_avatar TEXT,
  participant_2_id TEXT,
  participant_2_name TEXT NOT NULL,
  participant_2_avatar TEXT,
  last_message_content TEXT,
  last_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_participant_1 ON conversations(participant_1_id);
CREATE INDEX IF NOT EXISTS idx_conversations_participant_2 ON conversations(participant_2_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);

-- Row Level Security (RLS) policies
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Simple policies (allow all for now, can be refined later)
CREATE POLICY "Allow all operations on messages" ON messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on conversations" ON conversations FOR ALL USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE conversations;
```

### Conversation ID Format

- **Authenticated 1-1**: `userId1_userId2` (sorted)
  - Example: `550e8400-e29b-41d4-a716-446655440000_660e8400-e29b-41d4-a716-446655440001`
- **Anonymous**: `anon_{userId}_{timestamp}` or `anon_{timestamp}_{randomId}`
  - Example: `anon_user-123_1730000000000`
  - Example: `anon_1730000000000_abc123`

## File Structure

```
src/
├── models/
│   ├── message.ts           # Message type definitions
│   ├── conversation.ts      # Conversation type definitions
│   └── index.ts            # Export all models
├── services/
│   └── chatService.ts      # Database operations
├── utils/
│   ├── chatHelpers.ts      # Helper functions
│   └── chatHelpers.example.ts  # Usage examples
├── hooks/
│   ├── use-realtime-chat.ts    # Realtime messaging hook
│   └── use-chat-scroll.ts      # Auto-scroll functionality
└── components/
    └── chat/
        ├── realtime-chat.tsx   # Main chat component
        └── chat-message.tsx    # Message item component
```

## Core Components

### 1. Models

#### Message Model (`src/models/message.ts`)

```typescript
export interface Message {
  id: number
  conversation_id: string
  sender_id: string | null  // null for anonymous
  sender_name: string
  sender_avatar: string | null
  content: string
  message_type: 'text' | 'image' | 'file'
  created_at: string
  is_deleted: boolean
}
```

#### Conversation Model (`src/models/conversation.ts`)

```typescript
export interface Conversation {
  id: string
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
```

### 2. Chat Service (`src/services/chatService.ts`)

Handles all database operations:

- `getOrCreateConversation()` - Get or create conversation
- `getUserConversations()` - List user's conversations
- `getConversationMessages()` - Get message history
- `sendMessage()` - Send a new message
- `deleteMessage()` - Soft delete a message
- `searchMessages()` - Search messages by content

### 3. Helper Functions (`src/utils/chatHelpers.ts`)

Utility functions for:

- Conversation ID generation
- Anonymous user management
- User information formatting
- Date/time formatting
- Message truncation

See `src/utils/chatHelpers.example.ts` for detailed usage examples.

## Usage Examples

### Example 1: Start Chat Between Two Users

```typescript
import { chatService } from '@/services/chatService'
import { generateConversationId, formatUserName } from '@/utils/chatHelpers'
import type { User } from '@/models/user'

async function startChat(currentUser: User, otherUser: User) {
  // Generate conversation ID
  const conversationId = generateConversationId(
    currentUser.userId,
    otherUser.userId
  )

  // Create or get conversation
  const conversation = await chatService.getOrCreateConversation(
    conversationId,
    {
      id: conversationId,
      participant_1_id: currentUser.userId,
      participant_1_name: formatUserName(currentUser),
      participant_1_avatar: currentUser.avatar || null,
      participant_2_id: otherUser.userId,
      participant_2_name: formatUserName(otherUser),
      participant_2_avatar: otherUser.avatar || null,
      is_anonymous: false,
    }
  )

  return conversation
}
```

### Example 2: Send a Message

```typescript
import { chatService } from '@/services/chatService'
import { formatUserName } from '@/utils/chatHelpers'

async function sendMessage(
  conversationId: string,
  currentUser: User,
  messageContent: string
) {
  const message = await chatService.sendMessage({
    conversation_id: conversationId,
    sender_id: currentUser.userId,
    sender_name: formatUserName(currentUser),
    sender_avatar: currentUser.avatar || null,
    content: messageContent,
    message_type: 'text',
  })

  return message
}
```

### Example 3: Anonymous Chat

```typescript
import { getOrCreateAnonymousUser, generateAnonymousConversationId } from '@/utils/chatHelpers'
import { chatService } from '@/services/chatService'

async function startAnonymousChat(targetUserId: string) {
  // Get anonymous user from localStorage
  const anonUser = getOrCreateAnonymousUser()
  
  // Generate conversation ID
  const conversationId = generateAnonymousConversationId(targetUserId)
  
  // Create conversation
  const conversation = await chatService.getOrCreateConversation(
    conversationId,
    {
      id: conversationId,
      participant_1_id: null,
      participant_1_name: anonUser.name,
      participant_1_avatar: null,
      participant_2_id: targetUserId,
      participant_2_name: 'Support', // or fetch from API
      participant_2_avatar: null,
      is_anonymous: true,
    }
  )
  
  return { conversation, anonUser }
}
```

### Example 4: Use Realtime Chat Component

```typescript
import { RealtimeChat } from '@/components/chat/realtime-chat'
import { useAuth } from '@/providers/AuthProvider'

function ChatPage() {
  const { userData } = useAuth()
  const conversationId = 'user-123_user-456' // From route params or props
  
  return (
    <RealtimeChat
      roomName={conversationId}
      username={`${userData.firstName} ${userData.lastName}`}
    />
  )
}
```

## Integration with Existing System

### 1. Authentication

The chat system uses your existing JWT authentication. User IDs from your backend (`User.userId`) are stored as `TEXT` in Supabase, not linked to Supabase Auth.

### 2. User Management

User information (name, avatar) is **denormalized** in the chat tables. This means:
- ✅ No need to sync users between your backend and Supabase
- ✅ Fast queries without JOINs
- ✅ Historical accuracy (old messages show user info at time of sending)
- ⚠️ User profile updates don't affect old conversations (usually desired)

### 3. Anonymous Users

Anonymous users are stored in `localStorage`:
- `id`: Generated unique ID
- `name`: Random guest name (can be updated)
- `avatar`: null (can be added later)

Use `getOrCreateAnonymousUser()` to manage anonymous user sessions.

## Security Considerations

### Current Policy (Permissive)

```sql
CREATE POLICY "Allow all operations on messages" ON messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on conversations" ON conversations FOR ALL USING (true);
```

This allows anyone to read/write for simplicity during development.

### Recommended Policy (Production)

```sql
-- Only allow users to see their own conversations
CREATE POLICY "Users can view their conversations" ON conversations
  FOR SELECT USING (
    participant_1_id = auth.uid()::text OR 
    participant_2_id = auth.uid()::text
  );

-- Only allow users to see messages from their conversations
CREATE POLICY "Users can view their messages" ON messages
  FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM conversations 
      WHERE participant_1_id = auth.uid()::text 
         OR participant_2_id = auth.uid()::text
    )
  );
```

**Note**: This requires integrating Supabase Auth with your JWT system.

## Next Steps

1. ✅ **Database Setup**: Run the SQL schema in Supabase
2. ✅ **Models Created**: TypeScript interfaces defined
3. ✅ **Service Layer**: ChatService implemented
4. ✅ **Helper Functions**: Utilities created
5. ⏳ **Update Hooks**: Modify `use-realtime-chat.ts` to persist messages
6. ⏳ **Create Conversation List**: Component to show all user conversations
7. ⏳ **Update Chat UI**: Connect components to database
8. ⏳ **Testing**: Test with both authenticated and anonymous users

## Environment Variables

Add to your `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Common Operations

### Get User's Conversations

```typescript
const conversations = await chatService.getUserConversations(userId)
```

### Load Message History

```typescript
const messages = await chatService.getConversationMessages(conversationId, 50, 0)
```

### Search Messages

```typescript
const results = await chatService.searchMessages(conversationId, 'hello')
```

### Delete Message

```typescript
await chatService.deleteMessage(messageId)
```

## Performance Considerations

- **Pagination**: Use `limit` and `offset` for message loading
- **Indexes**: All frequently queried fields are indexed
- **Realtime**: Subscribe only to active conversation
- **Cleanup**: Unsubscribe from channels when component unmounts

## Troubleshooting

### Messages not appearing in real-time

1. Check Supabase realtime is enabled for tables
2. Verify subscription status in browser console
3. Check RLS policies aren't blocking reads

### Conversation ID mismatch

1. Always use `generateConversationId()` to ensure consistency
2. User IDs should be sorted alphabetically/numerically

### Anonymous user lost on refresh

1. Check localStorage is enabled
2. Use `getOrCreateAnonymousUser()` on page load
3. Consider session storage for temporary chats
