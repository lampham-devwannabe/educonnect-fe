# Chat System Quick Reference

## 🚀 Quick Start

### 1. Database Setup

Run in Supabase SQL Editor:

```sql
-- See CHAT_IMPLEMENTATION.md for full SQL schema
```

### 2. Environment Variables

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## 📦 Import Paths

```typescript
// Models
import { Message, Conversation } from '@/models'

// Service
import { chatService } from '@/services/chatService'

// Helpers
import {
  generateConversationId,
  generateAnonymousConversationId,
  formatUserName,
  getOrCreateAnonymousUser,
  formatMessageTime,
  getOtherParticipant
} from '@/utils/chatHelpers'

// Components
import { RealtimeChat } from '@/components/chat/realtime-chat'
```

## 🔧 Common Patterns

### Start a Chat (Authenticated Users)

```typescript
const conversationId = generateConversationId(user1.userId, user2.userId)

await chatService.getOrCreateConversation(conversationId, {
  id: conversationId,
  participant_1_id: user1.userId,
  participant_1_name: formatUserName(user1),
  participant_1_avatar: user1.avatar || null,
  participant_2_id: user2.userId,
  participant_2_name: formatUserName(user2),
  participant_2_avatar: user2.avatar || null,
  is_anonymous: false,
})
```

### Send a Message

```typescript
await chatService.sendMessage({
  conversation_id: conversationId,
  sender_id: currentUser.userId,
  sender_name: formatUserName(currentUser),
  sender_avatar: currentUser.avatar || null,
  content: 'Hello!',
  message_type: 'text',
})
```

### Get Conversations List

```typescript
const conversations = await chatService.getUserConversations(userId)
```

### Load Messages

```typescript
const messages = await chatService.getConversationMessages(
  conversationId,
  50,  // limit
  0    // offset
)
```

### Anonymous Chat

```typescript
const anonUser = getOrCreateAnonymousUser()
const conversationId = generateAnonymousConversationId(targetUserId)

await chatService.sendMessage({
  conversation_id: conversationId,
  sender_id: null,
  sender_name: anonUser.name,
  sender_avatar: null,
  content: 'Need help!',
  message_type: 'text',
})
```

## 🎨 UI Components

### Basic Chat

```tsx
<RealtimeChat
  roomName={conversationId}
  username={formatUserName(currentUser)}
/>
```

### Chat with Initial Messages

```tsx
const [messages, setMessages] = useState<Message[]>([])

// Load initial messages
useEffect(() => {
  chatService.getConversationMessages(conversationId).then(setMessages)
}, [conversationId])

<RealtimeChat
  roomName={conversationId}
  username={formatUserName(currentUser)}
  messages={messages}
  onMessage={(newMessages) => {
    // Optionally handle message updates
    console.log('Messages updated:', newMessages)
  }}
/>
```

## 🔍 Helper Functions Cheat Sheet

| Function | Purpose | Example |
|----------|---------|---------|
| `generateConversationId(id1, id2)` | Create consistent ID for 1-1 chat | `generateConversationId('user-1', 'user-2')` |
| `generateAnonymousConversationId(id?)` | Create anonymous chat ID | `generateAnonymousConversationId('user-1')` |
| `isAnonymousConversation(id)` | Check if conversation is anonymous | `isAnonymousConversation('anon_123')` |
| `formatUserName(user)` | Get full name or fallback to username | `formatUserName(user)` |
| `getOrCreateAnonymousUser()` | Get/create anonymous user from localStorage | `getOrCreateAnonymousUser()` |
| `getOtherParticipant(conv, userId)` | Get other user in conversation | `getOtherParticipant(conversation, currentUserId)` |
| `formatMessageTime(timestamp)` | Format time (e.g., "10:30 AM") | `formatMessageTime(msg.created_at)` |
| `formatConversationDate(timestamp)` | Smart date formatting | `formatConversationDate(conv.updated_at)` |
| `truncateMessage(text, length)` | Truncate with ellipsis | `truncateMessage(content, 50)` |

## 📊 Data Flow

```
User Action → ChatService → Supabase → Realtime Update → UI Update
     ↓                          ↓
  Local State              Database
```

### Sending Message Flow

1. User types message
2. `sendMessage()` called
3. Insert to `messages` table
4. Update `conversations` table (last message)
5. Supabase broadcasts to all subscribers
6. Other users receive real-time update
7. UI updates automatically

## 🔒 Security Notes

### Current (Development)

```sql
-- ⚠️ Allows anyone to read/write
CREATE POLICY "Allow all" ON messages FOR ALL USING (true);
```

### Production (Recommended)

```sql
-- ✅ Only show user's conversations
CREATE POLICY "Users see own conversations" ON conversations
  FOR SELECT USING (
    participant_1_id = auth.uid()::text OR 
    participant_2_id = auth.uid()::text
  );
```

## 🐛 Debugging

### Check Supabase Connection

```typescript
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()
const { data, error } = await supabase.from('messages').select('count')
console.log('Connection:', data, error)
```

### Check Realtime Status

```typescript
const channel = supabase.channel(conversationId)
channel.subscribe((status) => {
  console.log('Realtime status:', status)
  // Should be 'SUBSCRIBED' when connected
})
```

### Check RLS Policies

```sql
-- In Supabase SQL Editor
SELECT * FROM pg_policies WHERE tablename = 'messages';
```

## 📝 Conversation ID Formats

| Type | Format | Example |
|------|--------|---------|
| Authenticated 1-1 | `{userId1}_{userId2}` | `user-123_user-456` |
| Anonymous with user | `anon_{userId}_{timestamp}` | `anon_user-123_1730000000000` |
| Fully anonymous | `anon_{timestamp}_{randomId}` | `anon_1730000000000_abc123` |

## 🎯 Best Practices

1. ✅ Always use helper functions for conversation IDs
2. ✅ Denormalize user data (name, avatar) at message time
3. ✅ Subscribe to realtime only for active conversations
4. ✅ Unsubscribe on component unmount
5. ✅ Handle offline scenarios gracefully
6. ✅ Paginate message history for performance
7. ✅ Use `is_deleted` flag instead of hard deletes

## 🚨 Common Mistakes

❌ **Don't** manually create conversation IDs
```typescript
const id = `${user1}_${user2}` // Wrong!
```

✅ **Do** use helper function
```typescript
const id = generateConversationId(user1, user2) // Correct!
```

❌ **Don't** forget to unsubscribe
```typescript
useEffect(() => {
  const channel = supabase.channel(id)
  channel.subscribe()
  // Missing cleanup!
})
```

✅ **Do** cleanup subscriptions
```typescript
useEffect(() => {
  const channel = supabase.channel(id)
  channel.subscribe()
  return () => supabase.removeChannel(channel)
}, [id])
```

## 📚 Resources

- Full Documentation: `docs/CHAT_IMPLEMENTATION.md`
- Usage Examples: `src/utils/chatHelpers.example.ts`
- Service API: `src/services/chatService.ts`

