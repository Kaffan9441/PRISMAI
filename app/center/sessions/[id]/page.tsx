import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { SessionApprovalClient } from "@/components/sessions/session-approval-client"

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireRole(['center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: session } = await supabase
    .from('sessions')
    .select(`
      *,
      students(id, full_name, grade, subjects, parent_email, parent_name),
      tutor:users!sessions_tutor_id_fkey(id, full_name, email)
    `)
    .eq('id', id)
    .single()

  if (!session) notFound()

  // Get same-day check-in for this student
  const { data: checkin } = await supabase
    .from('checkins')
    .select('*')
    .eq('student_id', session.student_id)
    .gte('submitted_at', `${session.session_date}T00:00:00`)
    .lte('submitted_at', `${session.session_date}T23:59:59`)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  return (
    <SessionApprovalClient
      session={session}
      checkin={checkin}
      currentUserId={user.id}
    />
  )
}
