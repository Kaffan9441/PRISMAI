export type UserRole = 'super_admin' | 'center_admin' | 'tutor'

export type SessionStatus = 'draft' | 'pending' | 'approved' | 'rejected'

export type EmailType = 'session_summary' | 'weekly_digest' | 'homework'

export interface Center {
  id: string
  name: string
  slug: string
  settings: {
    notification_frequency: 'immediate' | 'weekly'
    subjects: string[]
  }
  created_at: string
}

export interface User {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  center_id: string | null
  avatar_url: string | null
  created_at: string
}

export interface Student {
  id: string
  center_id: string
  full_name: string
  grade: string
  subjects: string[]
  parent_email: string
  parent_name: string | null
  qr_token: string
  notes: string | null
  active: boolean
  created_at: string
}

export interface TutorStudent {
  id: string
  tutor_id: string
  student_id: string
  center_id: string
  assigned_at: string
}

export interface Session {
  id: string
  center_id: string
  tutor_id: string
  student_id: string
  session_date: string
  subjects_covered: string[]
  raw_notes: string
  ai_comment: string | null
  final_comment: string | null
  status: SessionStatus
  rejection_reason: string | null
  approved_by: string | null
  approved_at: string | null
  submitted_at: string | null
  created_at: string
  updated_at: string
  // Joined fields
  student?: Student
  tutor?: User
}

export interface Checkin {
  id: string
  student_id: string
  center_id: string
  session_id: string | null
  submitted_at: string
  class_grades: Record<string, string>
  upcoming_tests: string | null
  has_upcoming_test: boolean
  homework_done: boolean | null
  session_rating: number | null
  additional_notes: string | null
  student?: Student
}

export interface EmailLog {
  id: string
  session_id: string | null
  student_id: string
  parent_email: string
  email_type: EmailType
  subject: string | null
  sent_at: string
  status: 'sent' | 'failed' | 'bounced'
  resend_message_id: string | null
}

export interface Channel {
  id: string
  center_id: string
  name: string
  description: string | null
  is_announcement: boolean
  created_by: string | null
  created_at: string
}

export interface Message {
  id: string
  center_id: string
  channel_id: string | null
  sender_id: string
  recipient_id: string | null
  content: string
  is_edited: boolean
  edited_at: string | null
  created_at: string
  sender?: User
}

export interface HomeworkSet {
  id: string
  center_id: string
  student_id: string | null
  session_id: string | null
  subject: string
  grade: string
  topics: string[]
  problems: HomeworkProblem[]
  generated_at: string
}

export interface HomeworkProblem {
  subject: string
  question: string
  difficulty: 'easy' | 'medium' | 'hard'
  hint?: string
}

export interface NavItem {
  name: string
  url: string
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>
}
