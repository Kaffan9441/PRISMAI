import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { QRDisplay } from "@/components/students/qr-display"
import { ExpandableTabs } from "@/components/ui/expandable-tabs"
import { ArrowLeft, Star, CheckCircle, XCircle, AlertTriangle } from "lucide-react"
import { ClipboardList, History, ScanLine, BookOpen } from "lucide-react"
import Link from "next/link"

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireRole(['center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: student } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .eq('center_id', user.center_id!)
    .single()

  if (!student) notFound()

  const [sessionsRes, checkinsRes] = await Promise.all([
    supabase
      .from('sessions')
      .select('id, session_date, subjects_covered, status, tutor:users!sessions_tutor_id_fkey(full_name)')
      .eq('student_id', id)
      .order('session_date', { ascending: false })
      .limit(10),
    supabase
      .from('checkins')
      .select('*')
      .eq('student_id', id)
      .order('submitted_at', { ascending: false })
      .limit(10),
  ])

  const sessions = sessionsRes.data ?? []
  const checkins = checkinsRes.data ?? []

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400",
    approved: "bg-green-500/15 text-green-400",
    rejected: "bg-red-500/15 text-red-400",
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/center/students"><ArrowLeft size={18} /></Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight">{student.full_name}</h1>
          <p className="text-muted-foreground text-sm">{student.grade} &middot; {student.subjects.join(', ')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info + QR */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Student Info</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <div className="text-muted-foreground text-xs mb-0.5">Grade</div>
                <div>{student.grade}</div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs mb-0.5">Subjects</div>
                <div className="flex flex-wrap gap-1">
                  {student.subjects.map((s: string) => (
                    <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs mb-0.5">Parent Email</div>
                <div>{student.parent_email}</div>
              </div>
              {student.parent_name && (
                <div>
                  <div className="text-muted-foreground text-xs mb-0.5">Parent Name</div>
                  <div>{student.parent_name}</div>
                </div>
              )}
              {student.notes && (
                <div>
                  <div className="text-muted-foreground text-xs mb-0.5">Internal Notes</div>
                  <div className="text-muted-foreground">{student.notes}</div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Check-in QR Code</CardTitle></CardHeader>
            <CardContent className="flex justify-center">
              <QRDisplay token={student.qr_token} studentName={student.full_name} />
            </CardContent>
          </Card>
        </div>

        {/* Right: Sessions & Check-ins */}
        <div className="lg:col-span-2 space-y-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3">
            <Card><CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{sessions.length}</div>
              <div className="text-xs text-muted-foreground">Sessions</div>
            </CardContent></Card>
            <Card><CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{checkins.length}</div>
              <div className="text-xs text-muted-foreground">Check-ins</div>
            </CardContent></Card>
            <Card><CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">
                {checkins.length > 0
                  ? (checkins.reduce((sum: number, c: Record<string, unknown>) => sum + (c.session_rating as number || 0), 0) / checkins.filter((c: Record<string, unknown>) => c.session_rating).length || 0).toFixed(1)
                  : '—'
                }
              </div>
              <div className="text-xs text-muted-foreground">Avg Rating</div>
            </CardContent></Card>
          </div>

          {/* Session history */}
          <Card>
            <CardHeader><CardTitle className="text-base">Session History</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">No sessions yet</div>
              ) : (
                <div className="divide-y divide-border">
                  {sessions.map((session: Record<string, unknown>) => (
                    <Link
                      key={session.id as string}
                      href={`/center/sessions/${session.id}`}
                      className="flex items-center gap-3 px-6 py-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">
                          {(session.subjects_covered as string[]).join(', ')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {session.session_date as string} &middot; {(session.users as Record<string, unknown>)?.full_name as string ?? 'Unknown Tutor'}
                        </div>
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

          {/* Check-in history */}
          <Card>
            <CardHeader><CardTitle className="text-base">Check-in History</CardTitle></CardHeader>
            <CardContent className="p-0">
              {checkins.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">No check-ins yet</div>
              ) : (
                <div className="divide-y divide-border">
                  {checkins.map((checkin: Record<string, unknown>) => (
                    <div key={checkin.id as string} className="px-6 py-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-xs text-muted-foreground">
                          {new Date(checkin.submitted_at as string).toLocaleDateString()}
                        </div>
                        {checkin.session_rating != null && (
                          <div className="flex items-center gap-1 text-yellow-400 text-xs">
                            <Star size={11} fill="currentColor" />
                            <span>{checkin.session_rating as number}/5</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {checkin.homework_done !== null && (
                          <div className={`flex items-center gap-1 ${checkin.homework_done ? 'text-green-400' : 'text-red-400'}`}>
                            {checkin.homework_done ? <CheckCircle size={11} /> : <XCircle size={11} />}
                            Homework {checkin.homework_done ? 'done' : 'not done'}
                          </div>
                        )}
                        {Boolean(checkin.has_upcoming_test) && (
                          <div className="flex items-center gap-1 text-orange-400">
                            <AlertTriangle size={11} />
                            Test: {checkin.upcoming_tests as string}
                          </div>
                        )}
                      </div>
                      {Object.keys((checkin.class_grades as Record<string, unknown>) ?? {}).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {Object.entries(checkin.class_grades as Record<string, string>).map(([subject, grade]) => (
                            <Badge key={subject} variant="outline" className="text-xs">
                              {subject}: {grade}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
