import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Clock,
  Users,
  FileText,
  Mail,
  ArrowRight,
  AlertCircle,
} from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

export default async function CenterHomePage() {
  const user = await requireRole(['center_admin', 'super_admin'])
  const supabase = await createClient()

  // Fetch stats in parallel
  const [pendingRes, studentsRes, sessionsRes, emailsRes, recentRes] = await Promise.all([
    supabase
      .from('sessions')
      .select('id', { count: 'exact' })
      .eq('center_id', user.center_id!)
      .eq('status', 'pending'),
    supabase
      .from('students')
      .select('id', { count: 'exact' })
      .eq('center_id', user.center_id!)
      .eq('active', true),
    supabase
      .from('sessions')
      .select('id', { count: 'exact' })
      .eq('center_id', user.center_id!)
      .gte('session_date', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
    supabase
      .from('email_logs')
      .select('id', { count: 'exact' })
      .eq('status', 'sent')
      .gte('sent_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
    supabase
      .from('sessions')
      .select('id, status, session_date, submitted_at, students(full_name), tutor:users!sessions_tutor_id_fkey(full_name)')
      .eq('center_id', user.center_id!)
      .order('updated_at', { ascending: false })
      .limit(5),
  ])

  const pendingCount = pendingRes.count ?? 0
  const studentsCount = studentsRes.count ?? 0
  const sessionsCount = sessionsRes.count ?? 0
  const emailsCount = emailsRes.count ?? 0
  const recentSessions = recentRes.data ?? []

  const stats = [
    {
      title: "Pending Approvals",
      value: pendingCount,
      icon: AlertCircle,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      href: "/center/sessions/pending",
      urgent: pendingCount > 0,
    },
    {
      title: "Active Students",
      value: studentsCount,
      icon: Users,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      href: "/center/students",
    },
    {
      title: "Sessions This Week",
      value: sessionsCount,
      icon: FileText,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      href: "/center/sessions",
    },
    {
      title: "Emails Sent (30d)",
      value: emailsCount,
      icon: Mail,
      color: "text-green-400",
      bg: "bg-green-500/10",
      href: "#",
    },
  ]

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400 border-orange-500/20",
    approved: "bg-green-500/15 text-green-400 border-green-500/20",
    rejected: "bg-red-500/15 text-red-400 border-red-500/20",
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back, {user.full_name?.split(' ')[0] ?? 'Manager'}</p>
      </div>

      {/* Urgent alert */}
      {pendingCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-orange-500/30 bg-orange-500/10 text-orange-400">
          <AlertCircle size={18} />
          <span className="text-sm font-medium">
            {pendingCount} session note{pendingCount > 1 ? 's' : ''} waiting for your approval
          </span>
          <Button asChild size="sm" variant="outline" className="ml-auto border-orange-500/30 text-orange-400 hover:bg-orange-500/20">
            <Link href="/center/sessions/pending">Review Now <ArrowRight size={14} className="ml-1" /></Link>
          </Button>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="hover:border-primary/30 transition-colors cursor-pointer group">
                <CardContent className="p-5">
                  <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                    <Icon className={stat.color} size={18} />
                  </div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.title}</div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/center/students/new"><Users size={14} className="mr-1.5" />Add Student</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/center/sessions/pending"><Clock size={14} className="mr-1.5" />Review Pending</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/center/homework"><FileText size={14} className="mr-1.5" />Generate Homework</Link>
        </Button>
      </div>

      {/* Recent session activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Recent Session Activity</CardTitle>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/center/sessions">View All <ArrowRight size={14} className="ml-1" /></Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {recentSessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No sessions yet</div>
          ) : (
            <div className="divide-y divide-border">
              {recentSessions.map((session: Record<string, unknown>) => (
                <Link key={session.id as string} href={`/center/sessions/${session.id}`} className="flex items-center gap-3 px-6 py-3 hover:bg-muted/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {(session.students as Record<string, unknown>)?.full_name as string ?? 'Unknown Student'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      by {(session.tutor as Record<string, unknown>)?.full_name as string ?? 'Unknown Tutor'} &middot; {session.session_date as string}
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
    </div>
  )
}
