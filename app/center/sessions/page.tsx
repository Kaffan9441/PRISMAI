import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Clock } from "lucide-react"
import Link from "next/link"

export default async function CenterSessionsPage() {
  const user = await requireRole(['center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: sessions } = await supabase
    .from('sessions')
    .select('id, session_date, subjects_covered, status, students(full_name, grade), tutor:users!sessions_tutor_id_fkey(full_name)')
    .eq('center_id', user.center_id!)
    .order('session_date', { ascending: false })
    .limit(50)

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400",
    approved: "bg-green-500/15 text-green-400",
    rejected: "bg-red-500/15 text-red-400",
  }

  const counts = {
    all: sessions?.length ?? 0,
    pending: sessions?.filter(s => s.status === 'pending').length ?? 0,
    approved: sessions?.filter(s => s.status === 'approved').length ?? 0,
    rejected: sessions?.filter(s => s.status === 'rejected').length ?? 0,
    draft: sessions?.filter(s => s.status === 'draft').length ?? 0,
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Sessions</h1>
          <p className="text-muted-foreground text-sm mt-1">{counts.all} sessions total</p>
        </div>
        {counts.pending > 0 && (
          <Button asChild variant="outline" className="border-orange-500/30 text-orange-400">
            <Link href="/center/sessions/pending">
              <Clock size={14} className="mr-2" />
              {counts.pending} Pending Review
            </Link>
          </Button>
        )}
      </div>

      {/* Status filter summary */}
      <div className="flex gap-3 flex-wrap">
        {[
          { label: 'All', count: counts.all, color: '' },
          { label: 'Pending', count: counts.pending, color: 'text-orange-400' },
          { label: 'Approved', count: counts.approved, color: 'text-green-400' },
          { label: 'Rejected', count: counts.rejected, color: 'text-red-400' },
          { label: 'Draft', count: counts.draft, color: 'text-muted-foreground' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`text-sm ${color || 'text-foreground'}`}>
            <span className="font-semibold">{count}</span>{' '}
            <span className="text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {!sessions || sessions.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">No sessions yet</div>
      ) : (
        <div className="space-y-2">
          {sessions.map((session) => {
            const student = session.students as unknown as Record<string, unknown>
            const tutor = session.tutor as unknown as Record<string, unknown>
            return (
              <Link key={session.id} href={`/center/sessions/${session.id}`}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer group">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium text-sm">{student?.full_name as string}</span>
                        <span className="text-muted-foreground text-xs">{student?.grade as string}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {(session.subjects_covered as string[]).join(', ')} &middot; {session.session_date} &middot; {tutor?.full_name as string}
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-xs ${statusColors[session.status] ?? ''}`}>
                      {session.status}
                    </Badge>
                    <ArrowRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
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
