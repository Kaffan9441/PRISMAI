"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { toast } from "sonner"
import {
  ArrowLeft,
  Check,
  X,
  Edit3,
  Sparkles,
  Loader2,
  Star,
  AlertTriangle,
  CheckCircle,
  XCircle,
  User,
  Calendar,
  BookOpen,
} from "lucide-react"
import Link from "next/link"

interface SessionApprovalClientProps {
  session: Record<string, unknown>
  checkin: Record<string, unknown> | null
  currentUserId: string
}

export function SessionApprovalClient({ session, checkin, currentUserId }: SessionApprovalClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const student = session.students as Record<string, unknown>
  const tutor = (session.tutor ?? session.users) as Record<string, unknown>

  const [editedComment, setEditedComment] = useState(
    (session.final_comment ?? session.ai_comment ?? '') as string
  )
  const [rejectReason, setRejectReason] = useState("")
  const [rewriteContext, setRewriteContext] = useState("")
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [showRewriteDialog, setShowRewriteDialog] = useState(false)
  const [loading, setLoading] = useState<string | null>(null)

  const handleApprove = async () => {
    setLoading('approve')
    try {
      // 1. Update session status
      const { error } = await supabase.from('sessions').update({
        status: 'approved',
        final_comment: editedComment,
        approved_by: currentUserId,
        approved_at: new Date().toISOString(),
      }).eq('id', session.id as string)

      if (error) throw error

      // 2. Trigger parent email
      await fetch('/api/email/send-session-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: session.id }),
      })

      toast.success('Session approved and email sent to parent!')
      router.push('/center/sessions/pending')
      router.refresh()
    } catch (err: unknown) {
      toast.error((err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error("Please provide a rejection reason"); return }
    setLoading('reject')
    try {
      const { error } = await supabase.from('sessions').update({
        status: 'rejected',
        rejection_reason: rejectReason,
      }).eq('id', session.id as string)

      if (error) throw error

      toast.success('Session returned to tutor for revision')
      setShowRejectDialog(false)
      router.push('/center/sessions/pending')
      router.refresh()
    } catch (err: unknown) {
      toast.error((err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  const handleAIRewrite = async () => {
    setLoading('rewrite')
    try {
      const res = await fetch('/api/ai/generate-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student?.full_name,
          grade: student?.grade,
          subjects: session.subjects_covered,
          sessionDate: session.session_date,
          rawNotes: session.raw_notes,
          managerContext: rewriteContext,
        }),
      })
      const { comment } = await res.json()
      setEditedComment(comment)
      setShowRewriteDialog(false)
      toast.success('AI has rewritten the comment')
    } catch {
      toast.error('Failed to generate AI comment')
    } finally {
      setLoading(null)
    }
  }

  const handleSaveEdits = async () => {
    setLoading('save')
    try {
      await supabase.from('sessions').update({ final_comment: editedComment }).eq('id', session.id as string)
      toast.success('Edits saved')
    } catch {
      toast.error('Failed to save')
    } finally {
      setLoading(null)
    }
  }

  const isPending = session.status === 'pending'
  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    pending: "bg-orange-500/15 text-orange-400",
    approved: "bg-green-500/15 text-green-400",
    rejected: "bg-red-500/15 text-red-400",
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/center/sessions/pending"><ArrowLeft size={18} /></Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight">{student?.full_name as string}</h1>
            <Badge variant="outline" className={`text-xs ${statusColors[session.status as string]}`}>
              {session.status as string}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
            <span className="flex items-center gap-1"><Calendar size={12} />{session.session_date as string}</span>
            <span className="flex items-center gap-1"><User size={12} />{tutor?.full_name as string}</span>
            <span className="flex items-center gap-1"><BookOpen size={12} />{(session.subjects_covered as string[]).join(', ')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Raw notes + check-in data */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base text-muted-foreground">Tutor&apos;s Raw Notes</CardTitle></CardHeader>
            <CardContent>
              <div className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/50 rounded-lg p-4 border border-border">
                {session.raw_notes as string}
              </div>
            </CardContent>
          </Card>

          {/* Check-in data */}
          {checkin && (
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardHeader><CardTitle className="text-base text-blue-400">Student Check-in (Same Day)</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                {checkin.session_rating != null && (
                  <div className="flex items-center gap-2">
                    <Star size={14} className="text-yellow-400 fill-yellow-400" />
                    <span>Session rated {checkin.session_rating as number}/5</span>
                  </div>
                )}
                {checkin.homework_done !== null && (
                  <div className={`flex items-center gap-2 ${checkin.homework_done ? 'text-green-400' : 'text-red-400'}`}>
                    {checkin.homework_done ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    <span>Homework {checkin.homework_done ? 'completed' : 'not completed'}</span>
                  </div>
                )}
                {Boolean(checkin.has_upcoming_test) && (
                  <div className="flex items-center gap-2 text-orange-400">
                    <AlertTriangle size={14} />
                    <span>Upcoming test: {checkin.upcoming_tests as string}</span>
                  </div>
                )}
                {Object.keys((checkin.class_grades as Record<string, unknown>) ?? {}).length > 0 && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1.5">Class Grades</div>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(checkin.class_grades as Record<string, string>).map(([subj, grade]) => (
                        <Badge key={subj} variant="outline" className="text-xs">{subj}: {grade}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {checkin.additional_notes != null && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Student Notes</div>
                    <div className="text-muted-foreground">{checkin.additional_notes as string}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: AI comment editor */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">
                {session.final_comment ? 'Final Comment' : session.ai_comment ? 'AI-Generated Comment' : 'Comment'}
              </CardTitle>
              {session.ai_comment != null && (
                <Badge variant="outline" className="text-xs text-violet-400 border-violet-500/20 bg-violet-500/10">
                  <Sparkles size={11} className="mr-1" />AI Generated
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              <Textarea
                value={editedComment}
                onChange={e => setEditedComment(e.target.value)}
                className="min-h-[280px] text-sm leading-relaxed resize-none"
                placeholder={isPending ? "AI comment will appear here, or type manually..." : "No comment generated"}
                disabled={!isPending}
              />
            </CardContent>
          </Card>

          {/* Action buttons */}
          {isPending && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleApprove}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  disabled={!!loading || !editedComment.trim()}
                >
                  {loading === 'approve' ? <Loader2 size={16} className="animate-spin mr-2" /> : <Check size={16} className="mr-2" />}
                  Approve & Send
                </Button>
                <Button
                  variant="outline"
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                  onClick={() => setShowRejectDialog(true)}
                  disabled={!!loading}
                >
                  <X size={16} className="mr-2" />
                  Reject
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={handleSaveEdits}
                  disabled={!!loading}
                >
                  {loading === 'save' ? <Loader2 size={16} className="animate-spin mr-2" /> : <Edit3 size={16} className="mr-2" />}
                  Save Edits
                </Button>
                <Button
                  variant="outline"
                  className="border-violet-500/30 text-violet-400 hover:bg-violet-500/10"
                  onClick={() => setShowRewriteDialog(true)}
                  disabled={!!loading}
                >
                  <Sparkles size={16} className="mr-2" />
                  AI Rewrite
                </Button>
              </div>
            </div>
          )}

          {session.status === 'rejected' && session.rejection_reason != null && (
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="p-4 text-sm text-red-400">
                <div className="font-medium mb-1">Rejection Reason</div>
                <div className="text-red-300">{session.rejection_reason as string}</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Reject dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Session Note</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="reject-reason">Reason for rejection</Label>
            <Textarea
              id="reject-reason"
              placeholder="Explain what needs to be revised or improved..."
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>Cancel</Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleReject}
              disabled={loading === 'reject'}
            >
              {loading === 'reject' ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
              Reject &amp; Return to Tutor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Rewrite dialog */}
      <Dialog open={showRewriteDialog} onOpenChange={setShowRewriteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>AI Rewrite</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="rewrite-context">Additional context for AI (optional)</Label>
            <Textarea
              id="rewrite-context"
              placeholder="e.g. 'Make it more specific about the algebra topics' or 'Emphasize the student's progress more'"
              value={rewriteContext}
              onChange={e => setRewriteContext(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRewriteDialog(false)}>Cancel</Button>
            <Button
              className="bg-violet-600 hover:bg-violet-700 text-white"
              onClick={handleAIRewrite}
              disabled={loading === 'rewrite'}
            >
              {loading === 'rewrite' ? <Loader2 size={16} className="animate-spin mr-2" /> : <Sparkles size={16} className="mr-2" />}
              Regenerate Comment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
