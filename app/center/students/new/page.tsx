"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { ArrowLeft, Loader2, UserPlus } from "lucide-react"
import Link from "next/link"

const GRADES = [
  "6th Grade", "7th Grade", "8th Grade",
  "9th Grade", "10th Grade", "11th Grade", "12th Grade"
]

const SUBJECTS = ["Math", "English", "Science", "History", "SAT Prep", "ACT Prep", "Reading", "Writing"]

export default function NewStudentPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: "",
    grade: "",
    parent_email: "",
    parent_name: "",
    subjects: [] as string[],
    notes: "",
  })

  const toggleSubject = (subject: string) => {
    setForm(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.grade) { toast.error("Please select a grade"); return }
    if (form.subjects.length === 0) { toast.error("Please select at least one subject"); return }

    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { toast.error("Not authenticated"); setLoading(false); return }

    const { data: profile } = await supabase.from('users').select('center_id').eq('id', user.id).single()
    if (!profile?.center_id) { toast.error("No center found"); setLoading(false); return }

    const { error } = await supabase.from('students').insert({
      center_id: profile.center_id,
      full_name: form.full_name,
      grade: form.grade,
      parent_email: form.parent_email,
      parent_name: form.parent_name || null,
      subjects: form.subjects,
      notes: form.notes || null,
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    toast.success(`${form.full_name} has been added!`)
    router.push('/center/students')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/center/students"><ArrowLeft size={18} /></Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Add New Student</h1>
          <p className="text-muted-foreground text-sm">Create a student profile and generate their QR code</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader><CardTitle className="text-base">Student Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                placeholder="e.g. Marcus Johnson"
                value={form.full_name}
                onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Grade *</Label>
              <div className="flex flex-wrap gap-2">
                {GRADES.map(grade => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, grade }))}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                      form.grade === grade
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Subjects *</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUBJECTS.map(subject => (
                  <div key={subject} className="flex items-center gap-2">
                    <Checkbox
                      id={`subject-${subject}`}
                      checked={form.subjects.includes(subject)}
                      onCheckedChange={() => toggleSubject(subject)}
                    />
                    <Label htmlFor={`subject-${subject}`} className="font-normal cursor-pointer">{subject}</Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Parent / Guardian</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="parent_email">Parent Email *</Label>
              <Input
                id="parent_email"
                type="email"
                placeholder="parent@email.com"
                value={form.parent_email}
                onChange={e => setForm(p => ({ ...p, parent_email: e.target.value }))}
                required
              />
              <p className="text-xs text-muted-foreground">Session summaries will be sent to this email</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent_name">Parent Name (optional)</Label>
              <Input
                id="parent_name"
                placeholder="e.g. Ms. Johnson"
                value={form.parent_name}
                onChange={e => setForm(p => ({ ...p, parent_name: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Internal Notes (optional)</CardTitle></CardHeader>
          <CardContent>
            <Textarea
              placeholder="Any internal notes about this student (not visible to parents)"
              value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              rows={3}
            />
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <><Loader2 size={16} className="animate-spin mr-2" />Creating Student...</>
          ) : (
            <><UserPlus size={16} className="mr-2" />Create Student &amp; Generate QR Code</>
          )}
        </Button>
      </form>
    </div>
  )
}
