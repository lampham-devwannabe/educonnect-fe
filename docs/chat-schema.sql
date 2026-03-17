-- ================================================
-- Chat System Database Schema for Supabase
-- ================================================
-- This schema supports 1-1 chat with both authenticated 
-- and anonymous users
--
-- Run this entire script in your Supabase SQL Editor
-- ================================================

-- ================================================
-- 1. DROP EXISTING TABLES (if you need to reset)
-- ================================================
-- Uncomment the lines below if you want to recreate tables
-- DROP TABLE IF EXISTS messages CASCADE;
-- DROP TABLE IF EXISTS conversations CASCADE;

-- ================================================
-- 2. CREATE TABLES
-- ================================================

-- Messages table (stores all chat messages)
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  sender_id TEXT,  -- Your system's userId (can be null for anonymous)
  sender_name TEXT NOT NULL,
  sender_avatar TEXT,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text',  -- 'text', 'image', 'file', etc.
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  is_deleted BOOLEAN DEFAULT FALSE
);

-- Conversations table (tracks conversation metadata)
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,  -- Format: "userId1_userId2" or "anon_xxx"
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

-- ================================================
-- 3. CREATE INDEXES FOR PERFORMANCE
-- ================================================

-- Messages indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id 
  ON messages(conversation_id);

CREATE INDEX IF NOT EXISTS idx_messages_created_at 
  ON messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_sender_id 
  ON messages(sender_id);

-- Conversations indexes
CREATE INDEX IF NOT EXISTS idx_conversations_participant_1 
  ON conversations(participant_1_id);

CREATE INDEX IF NOT EXISTS idx_conversations_participant_2 
  ON conversations(participant_2_id);

CREATE INDEX IF NOT EXISTS idx_conversations_updated_at 
  ON conversations(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at 
  ON conversations(last_message_at DESC);

-- ================================================
-- 4. ENABLE ROW LEVEL SECURITY (RLS)
-- ================================================

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- ================================================
-- 5. CREATE RLS POLICIES
-- ================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow all operations on messages" ON messages;
DROP POLICY IF EXISTS "Allow all operations on conversations" ON conversations;

-- DEVELOPMENT POLICIES (Permissive - good for testing)
-- These allow anyone to read/write for simplicity
CREATE POLICY "Allow all operations on messages" 
  ON messages FOR ALL 
  USING (true);

CREATE POLICY "Allow all operations on conversations" 
  ON conversations FOR ALL 
  USING (true);

-- ================================================
-- 6. PRODUCTION POLICIES (COMMENTED OUT)
-- ================================================
-- Uncomment these when you're ready for production
-- and integrate Supabase Auth with your JWT system

/*
-- Drop development policies
DROP POLICY IF EXISTS "Allow all operations on messages" ON messages;
DROP POLICY IF EXISTS "Allow all operations on conversations" ON conversations;

-- Conversations policies
CREATE POLICY "Users can view their conversations" 
  ON conversations FOR SELECT 
  USING (
    participant_1_id = auth.uid()::text OR 
    participant_2_id = auth.uid()::text OR
    is_anonymous = true  -- Allow viewing anonymous conversations
  );

CREATE POLICY "Users can create conversations" 
  ON conversations FOR INSERT 
  WITH CHECK (
    participant_1_id = auth.uid()::text OR 
    participant_2_id = auth.uid()::text OR
    is_anonymous = true
  );

CREATE POLICY "Users can update their conversations" 
  ON conversations FOR UPDATE 
  USING (
    participant_1_id = auth.uid()::text OR 
    participant_2_id = auth.uid()::text
  );

-- Messages policies
CREATE POLICY "Users can view messages from their conversations" 
  ON messages FOR SELECT 
  USING (
    conversation_id IN (
      SELECT id FROM conversations 
      WHERE participant_1_id = auth.uid()::text 
         OR participant_2_id = auth.uid()::text
         OR is_anonymous = true
    )
  );

CREATE POLICY "Users can send messages to their conversations" 
  ON messages FOR INSERT 
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM conversations 
      WHERE participant_1_id = auth.uid()::text 
         OR participant_2_id = auth.uid()::text
         OR is_anonymous = true
    )
  );

CREATE POLICY "Users can update their own messages" 
  ON messages FOR UPDATE 
  USING (
    sender_id = auth.uid()::text
  );
*/

-- ================================================
-- 7. ENABLE REALTIME
-- ================================================

-- Enable realtime for both tables
-- This allows real-time subscriptions via websockets
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE conversations;

-- ================================================
-- 8. HELPFUL FUNCTIONS (OPTIONAL)
-- ================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update conversations.updated_at
DROP TRIGGER IF EXISTS update_conversations_updated_at ON conversations;
CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- 9. TEST DATA (OPTIONAL - FOR DEVELOPMENT)
-- ================================================
-- Uncomment to insert test data

/*
-- Test conversation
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
  'test-user-1_test-user-2',
  'test-user-1',
  'Alice Smith',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
  'test-user-2',
  'Bob Jones',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
  false
) ON CONFLICT (id) DO NOTHING;

-- Test messages
INSERT INTO messages (
  conversation_id,
  sender_id,
  sender_name,
  sender_avatar,
  content,
  message_type
) VALUES 
  (
    'test-user-1_test-user-2',
    'test-user-1',
    'Alice Smith',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    'Hey Bob! How are you?',
    'text'
  ),
  (
    'test-user-1_test-user-2',
    'test-user-2',
    'Bob Jones',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    'Hi Alice! I''m doing great, thanks!',
    'text'
  ),
  (
    'test-user-1_test-user-2',
    'test-user-1',
    'Alice Smith',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    'That''s awesome! Want to grab coffee later?',
    'text'
  );

-- Update conversation with last message
UPDATE conversations 
SET 
  last_message_content = 'That''s awesome! Want to grab coffee later?',
  last_message_at = NOW()
WHERE id = 'test-user-1_test-user-2';
*/

-- ================================================
-- 10. VERIFICATION QUERIES
-- ================================================
-- Run these to verify everything is set up correctly

-- Check tables exist
SELECT 
  tablename, 
  schemaname 
FROM pg_tables 
WHERE tablename IN ('messages', 'conversations');

-- Check indexes exist
SELECT 
  indexname, 
  tablename 
FROM pg_indexes 
WHERE tablename IN ('messages', 'conversations');

-- Check RLS is enabled
SELECT 
  tablename, 
  rowsecurity 
FROM pg_tables 
WHERE tablename IN ('messages', 'conversations');

-- Check policies exist
SELECT 
  tablename, 
  policyname, 
  cmd 
FROM pg_policies 
WHERE tablename IN ('messages', 'conversations');

-- Check realtime is enabled
SELECT 
  schemaname, 
  tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime' 
  AND tablename IN ('messages', 'conversations');

-- ================================================
-- SETUP COMPLETE! 
-- ================================================
-- Next steps:
-- 1. Verify tables are created (check Supabase Table Editor)
-- 2. Verify realtime is enabled (check Supabase Realtime section)
-- 3. Test with your frontend application
-- ================================================

