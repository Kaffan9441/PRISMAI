import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Users, GraduationCap, FileText, Building2 } from "lucide-react"
import Link from "next/link"

export default async function AdminCenterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await requireRole(['super_admin'])
  const supabase = await createClient()

  const { data: center } = await supabase
    .from('centers')
    .select('*')
    .eq('id', id)
    .single()

  if (!center) notFound()

  const [usersRes, studentsRes, sessionsRes] = await Promise.all([
    supabase.from('users').select('id, full_name, email, role, created_at').eq('center_id', id).order('created_at'),
    supabase.from('students').select('id, full_name, grade, active').eq('center_id', id).order('full_name'),
    supabase.from('sessions').select('id, status, session_date').eq('center_id', id).order('session_date', { ascending: false }).limit(5),
  ])

  const users = usersRes.data ?? []
  const students = studentsRes.data ?? []
  const sessions = sessionsRes.data ?? []

  const roleColors: Record<string, string> = {
    center_admin: "bg-violet-500/15 text-violet-400",
    tutor: "bg-blue-500/15 text-blue-400",
    super_admin: "bg-orange-500/15 text-orange-400",
  }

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
          <Link href="/admin/centers"><ArrowLeft size={18} /></Link>
        </Button>
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Building2 size={16} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{center.name}</h1>
            <p className="text-muted-foreground text-sm">/{center.slug}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-5 flex items-center gap-3">
          <Users size={20} className="text-blue-400" />
          <div>
            <div className="text-2xl font-bold">{users.length}</div>
            <div className="text-xs text-muted-foreground">Staff Members</div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3">
          <GraduationCap size={20} className="text-green-400" />
          <div>
            <div className="text-2xl font-bold">{students.filter(s => s.active).length}</div>
            <div className="text-xs text-muted-foreground">Active Students</div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3">
          <FileText size={20} className="text-violet-400" />
          <div>
            <div className="text-2xl font-bold">{sessions.length}</div>
            <div className="text-xs text-muted-foreground">Recent Sessions</div>
          </div>
        </CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Staff */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Staff</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {users.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">No staff yet</div>
            ) : (
              <div className="divide-y divide-border">
                {users.map((u) => (
                  <div key={u.id} className="px-6 py-3 flex items-center gap-3">
                    <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                      {u.full_name?.charAt(0) ?? u.email.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{u.full_name ?? 'Unnamed'}</div>
                      <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                    </div>
                    <Badge variant="outline" className={`text-xs ${roleColors[u.role] ?? ''}`}>
                      {u.role.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Students */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Students ({students.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {students.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">No students yet</div>
            ) : (
              <div className="divide-y divide-border max-h-64 overflow-y-auto">
                {students.map((s) => (
                  <div key={s.id} className="px-6 py-2.5 flex items-center gap-3 text-sm">
                    <div className="flex-1">{s.full_name}</div>
                    <div className="text-muted-foreground text-xs">{s.grade}</div>
                    {!s.active && <Badge variant="outline" className="text-xs text-muted-foreground">Inactive</Badge>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent sessions */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Recent Sessions</CardTitle></CardHeader>
          <CardContent className="p-0">
            {sessions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">No sessions yet</div>
            ) : (
              <div className="divide-y divide-border">
                {sessions.map((s) => (
                  <div key={s.id} className="px-6 py-3 flex items-center gap-3 text-sm">
                    <div className="flex-1 text-muted-foreground">{s.session_date}</div>
                    <Badge variant="outline" className={`text-xs ${statusColors[s.status] ?? ''}`}>
                      {s.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
