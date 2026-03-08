import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { generateHomeworkProblems } from '@/lib/gemini'
import { SessionSummaryEmail } from '@/emails/session-summary'
import { render } from '@react-email/components'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId } = await request.json()

  // Fetch session + student + center details
  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .select(`
      *,
      students(full_name, grade, subjects, parent_email, parent_name),
      centers(name)
    `)
    .eq('id', sessionId)
    .single()

  if (sessionError || !session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  }

  const student = session.students
  const center = session.centers
  const comment = session.final_comment ?? session.ai_comment ?? ''

  // Get latest check-in for this student on session day
  const { data: checkin } = await supabase
    .from('checkins')
    .select('class_grades, has_upcoming_test, upcoming_tests')
    .eq('student_id', session.student_id)
    .gte('submitted_at', `${session.session_date}T00:00:00`)
    .lte('submitted_at', `${session.session_date}T23:59:59`)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Generate practice problems
  let homeworkProblems: Array<{subject: string; question: string; difficulty: 'easy'|'medium'|'hard'; hint?: string}> = []
  try {
    homeworkProblems = await generateHomeworkProblems({
      grade: student.grade,
      subjects: session.subjects_covered,
      topics: session.subjects_covered.join(', '),
      count: 4,
      difficulty: 'mixed',
    })
  } catch {
    // Non-fatal — send email without problems if generation fails
  }

  // Render email
  const emailHtml = await render(
    SessionSummaryEmail({
      centerName: center.name,
      parentName: student.parent_name,
      studentName: student.full_name,
      sessionDate: session.session_date,
      subjects: session.subjects_covered,
      comment,
      homeworkProblems,
      classGrades: checkin?.class_grades ?? {},
      hasUpcomingTest: checkin?.has_upcoming_test ?? false,
      upcomingTests: checkin?.upcoming_tests,
    })
  )

  // Send via Resend
  const { data: emailData, error: emailError } = await resend.emails.send({
    from: FROM_EMAIL,
    to: student.parent_email,
    subject: `${student.full_name}'s Tutoring Session — ${session.session_date}`,
    html: emailHtml,
  })

  // Log email in DB
  const adminClient = await createAdminClient()
  await adminClient.from('email_logs').insert({
    session_id: sessionId,
    student_id: session.student_id,
    parent_email: student.parent_email,
    email_type: 'session_summary',
    subject: `${student.full_name}'s Tutoring Session — ${session.session_date}`,
    status: emailError ? 'failed' : 'sent',
    resend_message_id: emailData?.id ?? null,
  })

  if (emailError) {
    console.error('Email send error:', emailError)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }

  return NextResponse.json({ success: true, messageId: emailData?.id })
}
