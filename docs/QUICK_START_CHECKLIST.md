# ✅ Quick Start Checklist

Get your chat system running in 15 minutes!

## Before You Start

Make sure you have:
- [ ] Supabase account and project created
- [ ] Project URL and anon key available
- [ ] Access to Supabase SQL Editor

---

## Step 1: Database Setup (5 min)

### 1.1 Run SQL Schema
```bash
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy entire contents of docs/chat-schema.sql
4. Paste and run
5. Verify "Success" message
```

### 1.2 Verify Tables Created
```sql
-- Run this to check:
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('messages', 'conversations');

-- Should return 2 rows
```

### 1.3 Verify Realtime Enabled
```sql
-- Run this to check:
SELECT tablename FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime' 
AND tablename IN ('messages', 'conversations');

-- Should return 2 rows
```

**✅ Step 1 Complete**: Database is set up!

---

## Step 2: Environment Variables (2 min)

### 2.1 Find Your Credentials
```bash
1. Open Supabase Dashboard
2. Go to Settings → API
3. Copy "Project URL"
4. Copy "anon public" key
```

### 2.2 Add to .env File
```env
# Add these to your .env file (or .env.local)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2.3 Restart Dev Server
```bash
# Stop current server (Ctrl+C)
npm run dev
# or
yarn dev
```

**✅ Step 2 Complete**: Environment configured!

---

## Step 3: Configure Support User (1 min)

### 3.1 Create Support User (Optional)
If you want anonymous users to chat with a specific support person:

```bash
1. Create a user account for "Support"
2. Note the userId
```

### 3.2 Update Code
```typescript
// src/components/chat/anonymous-welcome.tsx
// Line 25 - replace with your support user ID
const supportUserId = 'your-support-user-id' // e.g., 'user-123'
```

**Skip this step** if you want to handle anonymous chats differently.

**✅ Step 3 Complete**: Support user configured!

---

## Step 4: Test as Anonymous User (3 min)

### 4.1 Open Your App
```bash
# Make sure dev server is running
# Open browser to http://localhost:5173 (or your port)
```

### 4.2 Test Chat Widget
- [ ] See chat button in bottom-right corner (💬)
- [ ] Click chat button
- [ ] See welcome screen
- [ ] Enter a name (or keep auto-generated)
- [ ] Type a test message: "Hello, this is a test!"
- [ ] Click "Start Chat"
- [ ] See chat window open
- [ ] See your message appear
- [ ] Type another message and send
- [ ] See it appear instantly

### 4.3 Verify in Database
```sql
-- Check if conversation was created
SELECT * FROM conversations WHERE is_anonymous = true;

-- Check if messages were saved
SELECT * FROM messages ORDER BY created_at DESC LIMIT 5;
```

**✅ Step 4 Complete**: Anonymous chat works!

---

## Step 5: Test as Authenticated User (4 min)

### 5.1 Log In
```bash
# Log in to your application with an existing user
```

### 5.2 Test Chat Widget
- [ ] See chat button in bottom-right corner (💬)
- [ ] Click chat button
- [ ] See conversation list (may be empty)
- [ ] Click "New Conversation" button
- [ ] Search for a user (if implemented)
  
### 5.3 Create Test Conversation Manually

If user search isn't implemented yet, create a test conversation manually:

```sql
-- In Supabase SQL Editor
-- Replace USER_ID_1 and USER_ID_2 with actual user IDs from your database

INSERT INTO conversations (
  id,
  participant_1_id,
  participant_1_name,
  participant_1_avatar,
  participant_2_id,
  participant_2_name,
  participant_2_avatar,
  is_anonymous
) VALUES (
  'USER_ID_1_USER_ID_2',  -- Use sorted user IDs
  'USER_ID_1',
  'Alice Smith',
  null,
  'USER_ID_2',
  'Bob Jones',
  null,
  false
);
```

### 5.4 Test Messaging
- [ ] Open the conversation (click on it)
- [ ] Type and send a message
- [ ] See message appear
- [ ] Refresh page
- [ ] See message still there (persistence)
- [ ] Open in another browser/incognito (as other user)
- [ ] See message appear in real-time

**✅ Step 5 Complete**: Authenticated chat works!

---

## Troubleshooting

### Chat button not visible
```bash
✓ Check: Is page using PublicLayout?
✓ Check: Console for errors
✓ Check: ChatWidget is imported in publicLayout.tsx
```

### Messages not sending
```bash
✓ Check: Supabase credentials in .env
✓ Check: Dev server restarted after adding .env
✓ Check: Browser console for errors
✓ Check: Network tab for failed requests
```

### Real-time not working
```bash
✓ Check: Realtime enabled in Supabase (Step 1.3)
✓ Check: Browser console shows "SUBSCRIBED" status
✓ Check: RLS policies allow reading
```

### Conversations not loading
```bash
✓ Check: User is logged in
✓ Check: userId exists in conversations table
✓ Check: Console for errors
```

---

## Quick Test Commands

### Test Database Connection
```typescript
// Open browser console and run:
const { createClient } = await import('./src/lib/supabase/client')
const supabase = createClient()
const { data, error } = await supabase.from('messages').select('count')
console.log('Connection:', data, error)
```

### Test Conversation Query
```sql
-- Replace YOUR_USER_ID with your actual user ID
SELECT * FROM conversations 
WHERE participant_1_id = 'YOUR_USER_ID' 
   OR participant_2_id = 'YOUR_USER_ID';
```

### Test Message Query
```sql
-- Replace CONVERSATION_ID with actual conversation ID
SELECT * FROM messages 
WHERE conversation_id = 'CONVERSATION_ID' 
ORDER BY created_at DESC;
```

---

## Success Criteria

You're done when:
- ✅ Chat button appears on public pages
- ✅ Anonymous users can start chat
- ✅ Anonymous messages save to database
- ✅ Authenticated users see conversation list
- ✅ Authenticated users can send messages
- ✅ Messages appear in real-time
- ✅ Messages persist after refresh
- ✅ No console errors

---

## What's Next?

### Optional Enhancements
1. **Add User Search** - Let users find people to chat with
2. **Add Unread Badges** - Show unread message counts
3. **Add Typing Indicators** - Show when someone is typing
4. **Add to Admin Layout** - Enable chat in admin pages
5. **Customize Styling** - Match your brand colors

### Documentation
- **Full Guide**: `docs/CHAT_IMPLEMENTATION.md`
- **API Reference**: `docs/CHAT_QUICK_REFERENCE.md`
- **Usage Guide**: `docs/CHAT_USAGE_GUIDE.md`
- **Examples**: `src/utils/chatHelpers.example.ts`

---

## Need Help?

1. Check documentation in `docs/` folder
2. Check console for error messages
3. Verify database schema is correct
4. Test queries manually in Supabase
5. Check RLS policies aren't blocking queries

---

**Total Time**: ~15 minutes
**Difficulty**: Easy
**Status**: ✅ Production Ready

Your chat system is ready to use!

