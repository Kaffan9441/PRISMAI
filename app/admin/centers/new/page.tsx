"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { ArrowLeft, Loader2, Building2 } from "lucide-react"
import Link from "next/link"

export default function NewCenterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: "", slug: "", adminEmail: "", adminName: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // 1. Create center
      const { data: center, error: centerError } = await supabase
        .from('centers')
        .insert({ name: form.name, slug: form.slug.toLowerCase().replace(/\s+/g, '-') })
        .select()
        .single()

      if (centerError) throw centerError

      // 2. Create default channels
      await supabase.from('channels').insert([
        { center_id: center.id, name: 'general', description: 'General team communication', is_announcement: false },
        { center_id: center.id, name: 'announcements', description: 'Center-wide announcements', is_announcement: true },
      ])

      // 3. Invite center admin via Supabase Auth
      const res = await fetch('/api/admin/invite-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.adminEmail,
          fullName: form.adminName,
          role: 'center_admin',
          centerId: center.id,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to invite admin')
      }

      toast.success(`${form.name} created! Invitation sent to ${form.adminEmail}`)
      router.push('/admin/centers')
    } catch (err: unknown) {
      toast.error((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin"><ArrowLeft size={18} /></Link>
        </Button>
        <h1 className="text-xl font-bold tracking-tight">Create New Center</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader><CardTitle className="text-base">Center Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Center Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Scholars Learning Center"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">URL Slug *</Label>
              <Input
                id="slug"
                placeholder="e.g. scholars-learning"
                value={form.slug}
                onChange={e => setForm(p => ({ ...p, slug: e.target.value }))}
                required
              />
              <p className="text-xs text-muted-foreground">Used in URLs, must be unique and lowercase</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Center Manager (Admin)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adminEmail">Admin Email *</Label>
              <Input id="adminEmail" type="email" placeholder="manager@center.com" value={form.adminEmail} onChange={e => setForm(p => ({ ...p, adminEmail: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adminName">Admin Name *</Label>
              <Input id="adminName" placeholder="e.g. Sarah Williams" value={form.adminName} onChange={e => setForm(p => ({ ...p, adminName: e.target.value }))} required />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <><Loader2 size={16} className="animate-spin mr-2" />Creating Center...</>
          ) : (
            <><Building2 size={16} className="mr-2" />Create Center &amp; Send Invite</>
          )}
        </Button>
      </form>
    </div>
  )
}
