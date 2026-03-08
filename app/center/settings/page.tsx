"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Loader2, Plus, X, Save } from "lucide-react"

export default function CenterSettingsPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [center, setCenter] = useState<{ id: string; name: string; slug: string; settings: { subjects: string[]; notification_frequency: string } } | null>(null)
  const [subjects, setSubjects] = useState<string[]>([])
  const [newSubject, setNewSubject] = useState("")
  const [notifFreq, setNotifFreq] = useState("immediate")

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: profile } = await supabase.from('users').select('center_id').eq('id', user.id).single()
      if (!profile?.center_id) return
      const { data: c } = await supabase.from('centers').select('*').eq('id', profile.center_id).single()
      if (c) {
        setCenter(c)
        setSubjects(c.settings?.subjects ?? [])
        setNotifFreq(c.settings?.notification_frequency ?? 'immediate')
      }
      setLoading(false)
    }
    load()
  }, [])

  const addSubject = () => {
    const trimmed = newSubject.trim()
    if (!trimmed || subjects.includes(trimmed)) return
    setSubjects(prev => [...prev, trimmed])
    setNewSubject("")
  }

  const removeSubject = (s: string) => setSubjects(prev => prev.filter(x => x !== s))

  const handleSave = async () => {
    if (!center) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('centers')
        .update({ settings: { subjects, notification_frequency: notifFreq } })
        .eq('id', center.id)
      if (error) throw error
      toast.success("Settings saved")
    } catch (err: unknown) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin" /></div>
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Center Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage subjects and notification preferences</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Center Info</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground w-20">Name</span>
            <span className="font-medium">{center?.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground w-20">Slug</span>
            <span className="font-mono text-muted-foreground">/{center?.slug}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Subjects</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {subjects.map(s => (
              <Badge key={s} variant="secondary" className="gap-1 pr-1">
                {s}
                <button onClick={() => removeSubject(s)} className="ml-0.5 hover:text-destructive transition-colors">
                  <X size={12} />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add subject (e.g. Chemistry)"
              value={newSubject}
              onChange={e => setNewSubject(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSubject()}
              className="flex-1"
            />
            <Button variant="outline" size="icon" onClick={addSubject}>
              <Plus size={16} />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Notifications</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Parent email frequency</Label>
            <div className="flex gap-3">
              {['immediate', 'daily', 'weekly'].map(freq => (
                <button
                  key={freq}
                  onClick={() => setNotifFreq(freq)}
                  className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                    notifFreq === freq
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:border-muted-foreground'
                  }`}
                >
                  {freq.charAt(0).toUpperCase() + freq.slice(1)}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {notifFreq === 'immediate' && 'Emails sent immediately when a session is approved'}
              {notifFreq === 'daily' && 'Emails batched and sent once per day'}
              {notifFreq === 'weekly' && 'Emails batched and sent once per week'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? <><Loader2 size={16} className="animate-spin mr-2" />Saving...</> : <><Save size={16} className="mr-2" />Save Settings</>}
      </Button>
    </div>
  )
}
