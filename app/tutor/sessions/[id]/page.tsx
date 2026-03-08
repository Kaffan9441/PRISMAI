import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, BookOpen, Sparkles, AlertTriangle } from "lucide-react"
import Link from "next/link"

export default async function TutorSessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireRole(['tutor', 'center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: session } = await supabase
    .from('sessions')
    .select('*, students(full_name, grade)')
    .eq('id', id)
    .eq('tutor_id', user.id)
    .single()

  if (!session) notFound()

  const student = session.students as Record<string, unknown>

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400",
    approved: "bg-green-500/15 text-green-400",
    rejected: "bg-red-500/15 text-red-400",
  }

  const statusMessages: Record<string, string> = {
    draft: "This session note is saved as a draft.",
    pending: "This session note is under review by your center manager.",
    approved: "This session note was approved and an email has been sent to the parent.",
    rejected: "This session note was returned for revision. See the reason below.",
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/tutor/sessions"><ArrowLeft size={18} /></Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight">{student?.full_name as string}</h1>
            <Badge variant="outline" className={`text-xs ${statusColors[session.status]}`}>
              {session.status}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
            <span className="flex items-center gap-1"><Calendar size={12} />{session.session_date}</span>
            <span className="flex items-center gap-1"><BookOpen size={12} />{session.subjects_covered.join(', ')}</span>
          </div>
        </div>
      </div>

      {/* Status banner */}
      <div className={`rounded-lg px-4 py-3 text-sm border ${
        session.status === 'approved' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
        session.status === 'rejected' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
        session.status === 'pending' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
        'bg-muted border-border text-muted-foreground'
      }`}>
        {statusMessages[session.status]}
      </div>

      {/* Rejection reason */}
      {session.status === 'rejected' && session.rejection_reason && (
        <Card className="border-red-500/20 bg-red-500/5">
          <CardContent className="p-4 flex gap-3">
            <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-red-400 mb-1">Rejection Reason</div>
              <div className="text-sm text-red-300">{session.rejection_reason}</div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Raw notes */}
      <Card>
        <CardHeader><CardTitle className="text-base text-muted-foreground">Your Notes</CardTitle></CardHeader>
        <CardContent>
          <div className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/50 rounded-lg p-4 border border-border">
            {session.raw_notes}
          </div>
        </CardContent>
      </Card>

      {/* AI / Final comment */}
      {(session.final_comment || session.ai_comment) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">
              {session.final_comment ? 'Approved Comment' : 'AI-Generated Comment'}
            </CardTitle>
            {session.ai_comment && !session.final_comment && (
              <Badge variant="outline" className="text-xs text-violet-400 border-violet-500/20 bg-violet-500/10">
                <Sparkles size={11} className="mr-1" />AI Generated
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {session.final_comment ?? session.ai_comment}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit button if draft or rejected */}
      {(session.status === 'draft' || session.status === 'rejected') && (
        <Button asChild className="w-full">
          <Link href={`/tutor/sessions/new?edit=${session.id}`}>
            Edit & Resubmit
          </Link>
        </Button>
      )}
    </div>
  )
}
