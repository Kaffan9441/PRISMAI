-- ============================================================
-- PRISM Database Schema
-- Run this in your Supabase SQL editor to set up all tables
-- ============================================================

-- Centers (multi-tenant root)
CREATE TABLE IF NOT EXISTS centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  settings JSONB DEFAULT '{"notification_frequency": "immediate", "subjects": ["Math", "English", "Science"]}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'tutor' CHECK (role IN ('super_admin', 'center_admin', 'tutor')),
  center_id UUID REFERENCES centers(id) ON DELETE SET NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students (managed by admin, not auth users)
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  grade TEXT NOT NULL,
  subjects TEXT[] DEFAULT '{}',
  parent_email TEXT NOT NULL,
  parent_name TEXT,
  qr_token UUID UNIQUE DEFAULT gen_random_uuid(),
  notes TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tutor-Student assignments
CREATE TABLE IF NOT EXISTS tutor_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tutor_id, student_id)
);

-- Session notes
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  subjects_covered TEXT[] NOT NULL DEFAULT '{}',
  raw_notes TEXT NOT NULL,
  ai_comment TEXT,
  final_comment TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sessions_updated_at
BEFORE UPDATE ON sessions
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Student QR check-ins
CREATE TABLE IF NOT EXISTS checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  session_id UUID REFERENCES sessions(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  class_grades JSONB DEFAULT '{}',
  upcoming_tests TEXT,
  has_upcoming_test BOOLEAN DEFAULT false,
  homework_done BOOLEAN,
  session_rating INT CHECK (session_rating BETWEEN 1 AND 5),
  additional_notes TEXT
);

-- Parent email logs
CREATE TABLE IF NOT EXISTS email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id) ON DELETE SET NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  parent_email TEXT NOT NULL,
  email_type TEXT DEFAULT 'session_summary',
  subject TEXT,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'bounced')),
  resend_message_id TEXT
);

-- Messaging channels
CREATE TABLE IF NOT EXISTS channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_announcement BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(center_id, name)
);

-- Channel members
CREATE TABLE IF NOT EXISTS channel_members (
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (channel_id, user_id)
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES users(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Message read receipts
CREATE TABLE IF NOT EXISTS message_reads (
  message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (message_id, user_id)
);

-- Homework sets
CREATE TABLE IF NOT EXISTS homework_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  session_id UUID REFERENCES sessions(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  grade TEXT NOT NULL,
  topics TEXT[] DEFAULT '{}',
  problems JSONB NOT NULL DEFAULT '[]',
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE homework_sets ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user's role
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Helper function: get current user's center_id
CREATE OR REPLACE FUNCTION get_my_center_id()
RETURNS UUID AS $$
  SELECT center_id FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Centers: super_admin sees all, others see own center
CREATE POLICY "centers_select" ON centers FOR SELECT USING (
  get_my_role() = 'super_admin' OR id = get_my_center_id()
);
CREATE POLICY "centers_insert" ON centers FOR INSERT WITH CHECK (get_my_role() = 'super_admin');
CREATE POLICY "centers_update" ON centers FOR UPDATE USING (
  get_my_role() = 'super_admin' OR (get_my_role() = 'center_admin' AND id = get_my_center_id())
);

-- Users: see users in same center
CREATE POLICY "users_select" ON users FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id() OR id = auth.uid()
);
CREATE POLICY "users_update" ON users FOR UPDATE USING (id = auth.uid() OR get_my_role() = 'super_admin');
CREATE POLICY "users_insert" ON users FOR INSERT WITH CHECK (true);

-- Students: center isolation
CREATE POLICY "students_select" ON students FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id()
);
CREATE POLICY "students_insert" ON students FOR INSERT WITH CHECK (
  center_id = get_my_center_id() AND get_my_role() IN ('center_admin', 'super_admin')
);
CREATE POLICY "students_update" ON students FOR UPDATE USING (
  center_id = get_my_center_id() AND get_my_role() IN ('center_admin', 'super_admin')
);
CREATE POLICY "students_delete" ON students FOR DELETE USING (
  center_id = get_my_center_id() AND get_my_role() IN ('center_admin', 'super_admin')
);

-- Tutor students
CREATE POLICY "tutor_students_select" ON tutor_students FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id()
);
CREATE POLICY "tutor_students_insert" ON tutor_students FOR INSERT WITH CHECK (
  center_id = get_my_center_id() AND get_my_role() IN ('center_admin', 'super_admin')
);
CREATE POLICY "tutor_students_delete" ON tutor_students FOR DELETE USING (
  center_id = get_my_center_id() AND get_my_role() IN ('center_admin', 'super_admin')
);

-- Sessions: tutors see own, admins see all in center
CREATE POLICY "sessions_select" ON sessions FOR SELECT USING (
  get_my_role() = 'super_admin'
  OR (center_id = get_my_center_id() AND get_my_role() = 'center_admin')
  OR (tutor_id = auth.uid() AND get_my_role() = 'tutor')
);
CREATE POLICY "sessions_insert" ON sessions FOR INSERT WITH CHECK (
  center_id = get_my_center_id() AND tutor_id = auth.uid()
);
CREATE POLICY "sessions_update" ON sessions FOR UPDATE USING (
  get_my_role() = 'super_admin'
  OR (center_id = get_my_center_id() AND get_my_role() = 'center_admin')
  OR (tutor_id = auth.uid() AND status = 'draft')
);

-- Checkins: center isolation (public insert handled via API route with service key)
CREATE POLICY "checkins_select" ON checkins FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id()
);
CREATE POLICY "checkins_insert" ON checkins FOR INSERT WITH CHECK (true);

-- Email logs
CREATE POLICY "email_logs_select" ON email_logs FOR SELECT USING (
  get_my_role() = 'super_admin' OR (
    EXISTS (SELECT 1 FROM students s WHERE s.id = student_id AND s.center_id = get_my_center_id())
  )
);
CREATE POLICY "email_logs_insert" ON email_logs FOR INSERT WITH CHECK (true);

-- Channels
CREATE POLICY "channels_select" ON channels FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id()
);
CREATE POLICY "channels_insert" ON channels FOR INSERT WITH CHECK (
  center_id = get_my_center_id() AND get_my_role() IN ('center_admin', 'super_admin')
);

-- Channel members
CREATE POLICY "channel_members_select" ON channel_members FOR SELECT USING (true);
CREATE POLICY "channel_members_insert" ON channel_members FOR INSERT WITH CHECK (true);
CREATE POLICY "channel_members_delete" ON channel_members FOR DELETE USING (user_id = auth.uid());

-- Messages
CREATE POLICY "messages_select" ON messages FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id()
);
CREATE POLICY "messages_insert" ON messages FOR INSERT WITH CHECK (
  center_id = get_my_center_id() AND sender_id = auth.uid()
);

-- Message reads
CREATE POLICY "message_reads_select" ON message_reads FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "message_reads_insert" ON message_reads FOR INSERT WITH CHECK (user_id = auth.uid());

-- Homework sets
CREATE POLICY "homework_sets_select" ON homework_sets FOR SELECT USING (
  get_my_role() = 'super_admin' OR center_id = get_my_center_id()
);
CREATE POLICY "homework_sets_insert" ON homework_sets FOR INSERT WITH CHECK (
  center_id = get_my_center_id()
);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE sessions;
