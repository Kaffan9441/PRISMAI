import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, FileText, PlusCircle, ArrowRight, AlertCircle } from "lucide-react"
import Link from "next/link"

export default async function TutorHomePage() {
  const user = await requireRole(['tutor', 'center_admin', 'super_admin'])
  const supabase = await createClient()

  const [studentsRes, sessionsRes, rejectedRes] = await Promise.all([
    supabase
      .from('tutor_students')
      .select('students(*)')
      .eq('tutor_id', user.id),
    supabase
      .from('sessions')
      .select('id, status, session_date, subjects_covered, students(full_name)')
      .eq('tutor_id', user.id)
      .order('created_at', { ascending: false })
      .limit(8),
    supabase
      .from('sessions')
      .select('id, rejection_reason, session_date, students(full_name)')
      .eq('tutor_id', user.id)
      .eq('status', 'rejected')
      .is('updated_at', null),
  ])

  const students = (studentsRes.data ?? []).map((a: Record<string, unknown>) => a.students).filter(Boolean)
  const sessions = sessionsRes.data ?? []
  const rejected = rejectedRes.data ?? []

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400",
    approved: "bg-green-500/15 text-green-400",
    rejected: "bg-red-500/15 text-red-400",
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back, {user.full_name?.split(' ')[0] ?? 'Tutor'}</p>
      </div>

      {/* Rejected sessions alert */}
      {rejected.length > 0 && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 space-y-2">
          <div className="flex items-center gap-2 text-red-400 font-medium text-sm">
            <AlertCircle size={16} />
            {rejected.length} session{rejected.length > 1 ? 's' : ''} returned for revision
          </div>
          {rejected.map((s: Record<string, unknown>) => (
            <Link key={s.id as string} href={`/tutor/sessions/${s.id}`} className="block text-xs text-red-300 hover:underline">
              &rarr; {(s.students as Record<string, unknown>)?.full_name as string} ({s.session_date as string}): {s.rejection_reason as string}
            </Link>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-5">
          <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center mb-3">
            <Users size={18} className="text-violet-400" />
          </div>
          <div className="text-2xl font-bold">{students.length}</div>
          <div className="text-xs text-muted-foreground">My Students</div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center mb-3">
            <FileText size={18} className="text-blue-400" />
          </div>
          <div className="text-2xl font-bold">{sessions.filter((s: Record<string, unknown>) => s.status === 'approved').length}</div>
          <div className="text-xs text-muted-foreground">Approved Sessions</div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="w-9 h-9 rounded-lg bg-orange-500/10 flex items-center justify-center mb-3">
            <FileText size={18} className="text-orange-400" />
          </div>
          <div className="text-2xl font-bold">{sessions.filter((s: Record<string, unknown>) => s.status === 'pending').length}</div>
          <div className="text-xs text-muted-foreground">Pending Review</div>
        </CardContent></Card>
      </div>

      {/* My Students */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">My Students</h2>
          <Button asChild size="sm" className="bg-primary hover:bg-primary/90">
            <Link href="/tutor/sessions/new"><PlusCircle size={14} className="mr-1.5" />New Session</Link>
          </Button>
        </div>

        {students.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground text-sm">
            No students assigned yet. Contact your center manager.
          </CardContent></Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {(students as Record<string, unknown>[]).map(student => (
              <Card key={student.id as string} className="hover:border-primary/30 transition-colors">
                <CardContent className="p-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center mb-2">
                    <span className="text-primary font-bold text-sm">{(student.full_name as string).charAt(0)}</span>
                  </div>
                  <div className="font-medium text-sm">{student.full_name as string}</div>
                  <div className="text-xs text-muted-foreground">{student.grade as string}</div>
                  <Button asChild size="sm" variant="outline" className="w-full mt-3 text-xs">
                    <Link href="/tutor/sessions/new">Log Session</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Recent sessions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">My Recent Sessions</CardTitle>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/tutor/sessions">View All <ArrowRight size={14} className="ml-1" /></Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {sessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No sessions logged yet</div>
          ) : (
            <div className="divide-y divide-border">
              {sessions.map((session: Record<string, unknown>) => (
                <Link key={session.id as string} href={`/tutor/sessions/${session.id}`} className="flex items-center gap-3 px-6 py-3 hover:bg-muted/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{(session.students as Record<string, unknown>)?.full_name as string}</div>
                    <div className="text-xs text-muted-foreground">{(session.subjects_covered as string[]).join(', ')} &middot; {session.session_date as string}</div>
                  </div>
                  <Badge variant="outline" className={`text-xs ${statusColors[session.status as string] ?? ''}`}>
                    {session.status as string}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
