"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "sonner"
import { UserPlus, Users, Loader2 } from "lucide-react"
import { User } from "@/types"

export default function TutorsPage() {
  const supabase = createClient()
  const [tutors, setTutors] = useState<User[]>([])
  const [centerId, setCenterId] = useState<string | null>(null)
  const [showInvite, setShowInvite] = useState(false)
  const [inviteForm, setInviteForm] = useState({ email: "", fullName: "" })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase.from('users').select('center_id').eq('id', user.id).single()
      if (!profile?.center_id) return

      setCenterId(profile.center_id)

      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('center_id', profile.center_id)
        .eq('role', 'tutor')
        .order('full_name')

      setTutors(data ?? [])
    }
    load()
  }, [supabase])

  const handleInvite = async () => {
    if (!inviteForm.email || !inviteForm.fullName) { toast.error("Fill in all fields"); return }
    setLoading(true)

    try {
      const res = await fetch('/api/admin/invite-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteForm.email,
          fullName: inviteForm.fullName,
          role: 'tutor',
          centerId,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error)
      }

      toast.success(`Invitation sent to ${inviteForm.email}`)
      setShowInvite(false)
      setInviteForm({ email: "", fullName: "" })

      // Reload tutors
      const { data } = await supabase.from('users').select('*').eq('center_id', centerId!).eq('role', 'tutor').order('full_name')
      setTutors(data ?? [])
    } catch (err: unknown) {
      toast.error((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tutors</h1>
          <p className="text-muted-foreground text-sm mt-1">{tutors.length} tutor{tutors.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowInvite(true)}>
          <UserPlus size={16} className="mr-1.5" />Invite Tutor
        </Button>
      </div>

      {tutors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Users size={24} className="text-muted-foreground" />
          </div>
          <h3 className="font-semibold mb-1">No tutors yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Invite your first tutor to get started</p>
          <Button size="sm" onClick={() => setShowInvite(true)}>
            <UserPlus size={14} className="mr-1.5" />Invite Tutor
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tutors.map(tutor => (
            <Card key={tutor.id}>
              <CardContent className="p-5 flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {(tutor.full_name ?? tutor.email).charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{tutor.full_name ?? 'Unnamed'}</div>
                  <div className="text-xs text-muted-foreground truncate">{tutor.email}</div>
                  <Badge variant="outline" className="text-xs mt-1 text-violet-400 border-violet-500/20">Tutor</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite a Tutor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tutor Name</Label>
              <Input placeholder="e.g. Marcus Williams" value={inviteForm.fullName} onChange={e => setInviteForm(p => ({ ...p, fullName: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="tutor@email.com" value={inviteForm.email} onChange={e => setInviteForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <p className="text-xs text-muted-foreground">They&apos;ll receive an email to set up their account and access the platform.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button>
            <Button onClick={handleInvite} disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : <UserPlus size={16} className="mr-2" />}
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
