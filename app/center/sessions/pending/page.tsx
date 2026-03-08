import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, FileText, ArrowRight } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

export default async function PendingSessionsPage() {
  const user = await requireRole(['center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: pending } = await supabase
    .from('sessions')
    .select(`
      id, session_date, subjects_covered, submitted_at, status,
      students(id, full_name, grade),
      tutor:users!sessions_tutor_id_fkey(id, full_name)
    `)
    .eq('center_id', user.center_id!)
    .eq('status', 'pending')
    .order('submitted_at', { ascending: true })

  const { data: recent } = await supabase
    .from('sessions')
    .select(`
      id, session_date, subjects_covered, approved_at, status,
      students(id, full_name, grade),
      tutor:users!sessions_tutor_id_fkey(id, full_name)
    `)
    .eq('center_id', user.center_id!)
    .in('status', ['approved', 'rejected'])
    .order('approved_at', { ascending: false })
    .limit(10)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Approval Queue</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {pending?.length ?? 0} session{(pending?.length ?? 0) !== 1 ? 's' : ''} waiting for review
        </p>
      </div>

      {/* Pending */}
      {!pending || pending.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center mb-4">
            <FileText size={24} className="text-green-400" />
          </div>
          <h3 className="font-semibold mb-1">All caught up!</h3>
          <p className="text-muted-foreground text-sm">No sessions pending review</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pending Review</h2>
          {pending.map((session: Record<string, unknown>) => {
            const student = session.students as Record<string, unknown>
            const tutor = session.tutor as Record<string, unknown>
            return (
              <Link key={session.id as string} href={`/center/sessions/${session.id}`}>
                <Card className="hover:border-orange-500/40 transition-all cursor-pointer group border-orange-500/20 bg-orange-500/5">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/15 flex items-center justify-center flex-shrink-0">
                      <Clock size={18} className="text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold">{student?.full_name as string}</span>
                        <Badge variant="outline" className="text-xs text-muted-foreground">{student?.grade as string}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {(session.subjects_covered as string[]).join(', ')} &middot; by {tutor?.full_name as string}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Submitted {formatDistanceToNow(new Date(session.submitted_at as string), { addSuffix: true })}
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      {/* Recently handled */}
      {recent && recent.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recently Handled</h2>
          {recent.map((session: Record<string, unknown>) => {
            const student = session.students as Record<string, unknown>
            const tutor = session.tutor as Record<string, unknown>
            const isApproved = session.status === 'approved'
            return (
              <Link key={session.id as string} href={`/center/sessions/${session.id}`}>
                <Card className="hover:border-primary/30 transition-all cursor-pointer opacity-70 hover:opacity-100">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium text-sm">{student?.full_name as string}</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${isApproved ? 'text-green-400 border-green-500/20' : 'text-red-400 border-red-500/20'}`}
                        >
                          {session.status as string}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {(session.subjects_covered as string[]).join(', ')} &middot; {session.session_date as string}
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
