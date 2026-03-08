"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { VoiceInput } from "@/components/sessions/voice-input"
import { toast } from "sonner"
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  SendHorizonal,
  User,
  BookOpen,
  CalendarDays,
  Save,
} from "lucide-react"
import Link from "next/link"
import { Student } from "@/types"

const SUBJECTS = ["Math", "English", "Science", "History", "SAT Prep", "ACT Prep", "Reading", "Writing"]

export default function NewSessionPage() {
  const router = useRouter()
  const supabase = createClient()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [form, setForm] = useState({
    student_id: "",
    session_date: new Date().toISOString().split('T')[0],
    subjects_covered: [] as string[],
    raw_notes: "",
    ai_comment: "",
  })
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

  useEffect(() => {
    const loadStudents = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Load students assigned to this tutor
      const { data: assignments } = await supabase
        .from('tutor_students')
        .select('student_id, students(*)')
        .eq('tutor_id', user.id)

      if (assignments) {
        const studentList = assignments.map((a: Record<string, unknown>) => a.students as Student).filter(Boolean)
        setStudents(studentList)
      }
    }
    loadStudents()
  }, [supabase])

  const handleVoiceTranscript = (text: string) => {
    setForm(prev => ({
      ...prev,
      raw_notes: prev.raw_notes + (prev.raw_notes ? ' ' : '') + text
    }))
  }

  const toggleSubject = (subject: string) => {
    setForm(prev => ({
      ...prev,
      subjects_covered: prev.subjects_covered.includes(subject)
        ? prev.subjects_covered.filter(s => s !== subject)
        : [...prev.subjects_covered, subject]
    }))
  }

  const handleStudentSelect = (studentId: string) => {
    const student = students.find(s => s.id === studentId) ?? null
    setSelectedStudent(student)
    setForm(prev => ({
      ...prev,
      student_id: studentId,
      subjects_covered: student?.subjects ?? [],
    }))
  }

  const generateAIComment = async () => {
    if (!form.raw_notes.trim()) { toast.error("Add some notes first"); return }
    if (!selectedStudent) { toast.error("Select a student first"); return }

    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/generate-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: selectedStudent.full_name,
          grade: selectedStudent.grade,
          subjects: form.subjects_covered,
          sessionDate: form.session_date,
          rawNotes: form.raw_notes,
        }),
      })
      const { comment, error } = await res.json()
      if (error) throw new Error(error)
      setForm(prev => ({ ...prev, ai_comment: comment }))
      toast.success("AI comment generated!")
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to generate comment")
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = async (status: 'draft' | 'pending') => {
    if (!form.student_id) { toast.error("Select a student"); return }
    if (!form.raw_notes.trim()) { toast.error("Add session notes"); return }
    if (form.subjects_covered.length === 0) { toast.error("Select subjects covered"); return }

    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data: profile } = await supabase.from('users').select('center_id').eq('id', user!.id).single()

      const { error } = await supabase.from('sessions').insert({
        center_id: profile!.center_id,
        tutor_id: user!.id,
        student_id: form.student_id,
        session_date: form.session_date,
        subjects_covered: form.subjects_covered,
        raw_notes: form.raw_notes,
        ai_comment: form.ai_comment || null,
        status,
        submitted_at: status === 'pending' ? new Date().toISOString() : null,
      })

      if (error) throw error

      toast.success(status === 'pending' ? 'Session submitted for approval!' : 'Draft saved')
      router.push('/tutor/sessions')
    } catch (err: unknown) {
      toast.error((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/tutor"><ArrowLeft size={18} /></Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight">New Session Note</h1>
          <p className="text-muted-foreground text-sm">Log a session for manager review and parent email</p>
        </div>
      </div>

      {/* Student + Date */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><User size={15} />Session Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Student *</Label>
            {students.length === 0 ? (
              <p className="text-sm text-muted-foreground">No students assigned to you yet. Contact your manager.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {students.map(student => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => handleStudentSelect(student.id)}
                    className={`p-3 text-left rounded-xl border text-sm transition-colors ${
                      form.student_id === student.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="font-medium">{student.full_name}</div>
                    <div className="text-xs text-muted-foreground">{student.grade}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Session Date *</Label>
            <input
              id="date"
              type="date"
              value={form.session_date}
              onChange={e => setForm(prev => ({ ...prev, session_date: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Subjects */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><BookOpen size={15} />Subjects Covered *</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SUBJECTS.map(subject => (
              <div key={subject} className="flex items-center gap-2">
                <Checkbox
                  id={`subj-${subject}`}
                  checked={form.subjects_covered.includes(subject)}
                  onCheckedChange={() => toggleSubject(subject)}
                />
                <Label htmlFor={`subj-${subject}`} className="font-normal cursor-pointer">{subject}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2"><CalendarDays size={15} />Session Notes *</CardTitle>
            <VoiceInput onTranscript={handleVoiceTranscript} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Type or speak freely — just say what happened. AI will format it into a professional summary.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="e.g. worked on quadratic equations, struggled with factoring at first but got it by end, practiced 10 problems, helped with homework due tomorrow..."
            value={form.raw_notes}
            onChange={e => setForm(prev => ({ ...prev, raw_notes: e.target.value }))}
            rows={6}
            className="text-sm"
          />

          <Button
            type="button"
            variant="outline"
            onClick={generateAIComment}
            disabled={aiLoading || !form.raw_notes.trim()}
            className="w-full border-violet-500/30 text-violet-400 hover:bg-violet-500/10"
          >
            {aiLoading ? (
              <><Loader2 size={16} className="animate-spin mr-2" />Generating...</>
            ) : (
              <><Sparkles size={16} className="mr-2" />Generate AI Comment</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* AI Preview */}
      {form.ai_comment && (
        <Card className="border-violet-500/20 bg-violet-500/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">AI-Generated Comment</CardTitle>
              <Badge variant="outline" className="text-xs text-violet-400 border-violet-500/20"><Sparkles size={11} className="mr-1" />AI</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Review and edit before submitting</p>
          </CardHeader>
          <CardContent>
            <Textarea
              value={form.ai_comment}
              onChange={e => setForm(prev => ({ ...prev, ai_comment: e.target.value }))}
              rows={8}
              className="text-sm leading-relaxed"
            />
          </CardContent>
        </Card>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => handleSubmit('draft')}
          disabled={loading}
        >
          {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />}
          Save Draft
        </Button>
        <Button
          className="flex-1 bg-primary hover:bg-primary/90"
          onClick={() => handleSubmit('pending')}
          disabled={loading}
        >
          {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : <SendHorizonal size={16} className="mr-2" />}
          Submit for Approval
        </Button>
      </div>
    </div>
  )
}
