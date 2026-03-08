import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, Users, FileText, Plus, ArrowRight } from "lucide-react"
import Link from "next/link"

export default async function AdminPage() {
  await requireRole(['super_admin'])
  const supabase = await createClient()

  const [centersRes, usersRes, sessionsRes] = await Promise.all([
    supabase.from('centers').select('id, name, slug, created_at').order('created_at', { ascending: false }),
    supabase.from('users').select('id', { count: 'exact' }),
    supabase.from('sessions').select('id', { count: 'exact' }).eq('status', 'approved'),
  ])

  const centers = centersRes.data ?? []
  const usersCount = usersRes.count ?? 0
  const approvedCount = sessionsRes.count ?? 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Platform Overview</h1>
          <p className="text-muted-foreground text-sm mt-1">PRISMAI Super Admin</p>
        </div>
        <Button asChild>
          <Link href="/admin/centers/new"><Plus size={16} className="mr-1.5" />New Center</Link>
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-5">
          <Building2 size={20} className="text-violet-400 mb-3" />
          <div className="text-2xl font-bold">{centers.length}</div>
          <div className="text-xs text-muted-foreground">Centers</div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <Users size={20} className="text-blue-400 mb-3" />
          <div className="text-2xl font-bold">{usersCount}</div>
          <div className="text-xs text-muted-foreground">Total Users</div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <FileText size={20} className="text-green-400 mb-3" />
          <div className="text-2xl font-bold">{approvedCount}</div>
          <div className="text-xs text-muted-foreground">Approved Sessions</div>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Centers</CardTitle>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/centers">View All <ArrowRight size={14} className="ml-1" /></Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {centers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No centers yet. <Link href="/admin/centers/new" className="text-primary hover:underline">Create the first one</Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {centers.map((center: Record<string, unknown>) => (
                <Link key={center.id as string} href={`/admin/centers/${center.id}`} className="flex items-center gap-3 px-6 py-4 hover:bg-muted/50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">{(center.name as string).charAt(0)}</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{center.name as string}</div>
                    <div className="text-xs text-muted-foreground">/{center.slug as string}</div>
                  </div>
                  <ArrowRight size={16} className="text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
