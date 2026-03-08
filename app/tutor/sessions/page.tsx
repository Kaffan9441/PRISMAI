import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

export default async function TutorSessionsPage() {
  const user = await requireRole(['tutor', 'center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: sessions } = await supabase
    .from('sessions')
    .select('id, session_date, subjects_covered, status, rejection_reason, students(full_name, grade)')
    .eq('tutor_id', user.id)
    .order('session_date', { ascending: false })

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400",
    approved: "bg-green-500/15 text-green-400",
    rejected: "bg-red-500/15 text-red-400",
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Sessions</h1>
        <p className="text-muted-foreground text-sm mt-1">{sessions?.length ?? 0} total sessions logged</p>
      </div>

      {!sessions || sessions.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          No sessions logged yet. <Link href="/tutor/sessions/new" className="text-primary hover:underline">Log your first session</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session: Record<string, unknown>) => {
            const student = session.students as Record<string, unknown>
            return (
              <Link key={session.id as string} href={`/tutor/sessions/${session.id}`}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer group">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium">{student?.full_name as string}</span>
                        <Badge variant="outline" className="text-xs text-muted-foreground">{student?.grade as string}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {(session.subjects_covered as string[]).join(', ')} &middot; {session.session_date as string}
                      </div>
                      {session.status === 'rejected' && session.rejection_reason != null && (
                        <div className="text-xs text-red-400 mt-1">
                          Rejected: {session.rejection_reason as string}
                        </div>
                      )}
                    </div>
                    <Badge variant="outline" className={`text-xs ${statusColors[session.status as string] ?? ''}`}>
                      {session.status as string}
                    </Badge>
                    <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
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
