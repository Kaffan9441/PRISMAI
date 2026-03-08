import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Building2, ArrowRight } from "lucide-react"
import Link from "next/link"

export default async function AdminCentersPage() {
  await requireRole(['super_admin'])
  const supabase = await createClient()

  const { data: centers } = await supabase
    .from('centers')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Centers</h1>
          <p className="text-muted-foreground text-sm mt-1">{centers?.length ?? 0} centers on the platform</p>
        </div>
        <Button asChild>
          <Link href="/admin/centers/new">
            <Plus size={16} className="mr-2" />
            New Center
          </Link>
        </Button>
      </div>

      {!centers || centers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Building2 size={40} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">No centers yet. Create your first center to get started.</div>
          <Button asChild className="mt-4" variant="outline">
            <Link href="/admin/centers/new">Create Center</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {centers.map((center) => (
            <Link key={center.id} href={`/admin/centers/${center.id}`}>
              <Card className="hover:border-primary/30 transition-colors cursor-pointer group">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 size={18} className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{center.name}</div>
                    <div className="text-sm text-muted-foreground">/{center.slug}</div>
                  </div>
                  <Badge variant="outline" className="text-xs text-green-400 border-green-500/20 bg-green-500/10">
                    Active
                  </Badge>
                  <div className="text-xs text-muted-foreground">
                    {new Date(center.created_at).toLocaleDateString()}
                  </div>
                  <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
