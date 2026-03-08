"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Star, CheckCircle, AlertTriangle, ChevronRight } from "lucide-react"
import { Student } from "@/types"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"

type Step = 'loading' | 'invalid' | 'grades' | 'tests' | 'homework' | 'rating' | 'notes' | 'success'

const GRADE_OPTIONS = ['A', 'B', 'C', 'D', 'F']
const gradeColors: Record<string, string> = {
  'A': 'bg-green-500/20 border-green-500/40 text-green-400',
  'B': 'bg-blue-500/20 border-blue-500/40 text-blue-400',
  'C': 'bg-yellow-500/20 border-yellow-500/40 text-yellow-400',
  'D': 'bg-orange-500/20 border-orange-500/40 text-orange-400',
  'F': 'bg-red-500/20 border-red-500/40 text-red-400',
}

export default function CheckinPage() {
  const params = useParams()
  const token = params.token as string
  const supabase = createClient()

  const [step, setStep] = useState<Step>('loading')
  const [student, setStudent] = useState<Student | null>(null)
  const [grades, setGrades] = useState<Record<string, string>>({})
  const [hasTest, setHasTest] = useState<boolean | null>(null)
  const [testDetails, setTestDetails] = useState("")
  const [homeworkDone, setHomeworkDone] = useState<boolean | null>(null)
  const [sessionRating, setSessionRating] = useState<number | null>(null)
  const [additionalNotes, setAdditionalNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const loadStudent = async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('qr_token', token)
        .eq('active', true)
        .single()

      if (error || !data) {
        setStep('invalid')
        return
      }

      setStudent(data)
      const initialGrades: Record<string, string> = {}
      data.subjects.forEach((s: string) => { initialGrades[s] = '' })
      setGrades(initialGrades)
      setStep('grades')
    }

    loadStudent()
  }, [token, supabase])

  const handleSubmit = async () => {
    if (!student) return
    setSubmitting(true)

    try {
      const { error } = await supabase.from('checkins').insert({
        student_id: student.id,
        center_id: student.center_id,
        class_grades: grades,
        has_upcoming_test: hasTest ?? false,
        upcoming_tests: hasTest ? testDetails : null,
        homework_done: homeworkDone,
        session_rating: sessionRating,
        additional_notes: additionalNotes || null,
      })

      if (error) throw error
      setStep('success')
    } catch {
      toast.error("Failed to submit. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  }

  if (step === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    )
  }

  if (step === 'invalid') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={28} className="text-red-400" />
          </div>
          <h1 className="text-xl font-bold mb-2">Invalid QR Code</h1>
          <p className="text-muted-foreground text-sm">This QR code is not recognized. Please scan the correct student card.</p>
        </div>
      </div>
    )
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-sm"
        >
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={36} className="text-green-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">All done, {student?.full_name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Your check-in has been recorded. Keep up the great work!</p>
        </motion.div>
      </div>
    )
  }

  const steps: Step[] = ['grades', 'tests', 'homework', 'rating', 'notes']
  const currentStepIndex = steps.indexOf(step)
  const totalSteps = steps.length
  const progress = ((currentStepIndex + 1) / totalSteps) * 100

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="px-6 pt-10 pb-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <span className="text-white font-bold text-[10px]">P</span>
          </div>
          <span className="font-bold text-sm">PRISM<span className="text-emerald-400">AI</span></span>
        </div>
        <h1 className="text-lg font-bold">Hey {student?.full_name.split(' ')[0]}! 👋</h1>
        <p className="text-muted-foreground text-sm">Quick check-in — takes about 1 minute</p>

        {/* Progress bar */}
        <div className="mt-4 h-1 bg-muted rounded-full">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="text-xs text-muted-foreground mt-1">{currentStepIndex + 1} of {totalSteps}</div>
      </div>

      {/* Step content */}
      <div className="flex-1 px-6 pb-24">
        <AnimatePresence mode="wait">
          {/* Step 1: Class grades */}
          {step === 'grades' && (
            <motion.div key="grades" {...pageVariants} transition={{ duration: 0.25 }}>
              <h2 className="text-xl font-bold mb-2">How are your classes going?</h2>
              <p className="text-muted-foreground text-sm mb-6">Tap your current grade for each subject</p>
              <div className="space-y-4">
                {student?.subjects.map(subject => (
                  <div key={subject}>
                    <div className="font-medium mb-2">{subject}</div>
                    <div className="flex gap-2">
                      {GRADE_OPTIONS.map(grade => (
                        <button
                          key={grade}
                          onClick={() => setGrades(prev => ({ ...prev, [subject]: grade }))}
                          className={`flex-1 py-3 rounded-xl border-2 font-bold text-lg transition-all ${
                            grades[subject] === grade
                              ? gradeColors[grade]
                              : 'border-border text-muted-foreground hover:border-border/80'
                          }`}
                        >
                          {grade}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: Upcoming tests */}
          {step === 'tests' && (
            <motion.div key="tests" {...pageVariants} transition={{ duration: 0.25 }}>
              <h2 className="text-xl font-bold mb-2">Any tests coming up?</h2>
              <p className="text-muted-foreground text-sm mb-8">In the next week or two</p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { label: "Yes!", value: true, emoji: "📝" },
                  { label: "Nope", value: false, emoji: "😊" },
                ].map(opt => (
                  <button
                    key={String(opt.value)}
                    onClick={() => setHasTest(opt.value)}
                    className={`p-6 rounded-2xl border-2 text-center transition-all ${
                      hasTest === opt.value
                        ? 'border-primary bg-primary/15'
                        : 'border-border hover:border-border/80'
                    }`}
                  >
                    <div className="text-3xl mb-2">{opt.emoji}</div>
                    <div className="font-semibold">{opt.label}</div>
                  </button>
                ))}
              </div>
              {hasTest && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <Textarea
                    placeholder="Which subject and when? e.g. 'Math chapter 5 test on Friday'"
                    value={testDetails}
                    onChange={e => setTestDetails(e.target.value)}
                    rows={3}
                    className="text-sm"
                  />
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Step 3: Homework */}
          {step === 'homework' && (
            <motion.div key="homework" {...pageVariants} transition={{ duration: 0.25 }}>
              <h2 className="text-xl font-bold mb-2">Did you complete your homework?</h2>
              <p className="text-muted-foreground text-sm mb-8">Since your last session</p>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { label: "Yes, all of it", value: true, emoji: "✅", color: "text-green-400" },
                  { label: "Mostly", value: null, emoji: "🟡", color: "text-yellow-400" },
                  { label: "Not really", value: false, emoji: "❌", color: "text-red-400" },
                ].map(opt => (
                  <button
                    key={opt.label}
                    onClick={() => setHomeworkDone(opt.value as boolean | null)}
                    className={`p-5 rounded-2xl border-2 flex items-center gap-4 transition-all ${
                      homeworkDone === opt.value
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-border/80'
                    }`}
                  >
                    <span className="text-2xl">{opt.emoji}</span>
                    <span className="font-semibold">{opt.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 4: Session rating */}
          {step === 'rating' && (
            <motion.div key="rating" {...pageVariants} transition={{ duration: 0.25 }}>
              <h2 className="text-xl font-bold mb-2">How was today&apos;s session?</h2>
              <p className="text-muted-foreground text-sm mb-10">Be honest — it helps us improve</p>
              <div className="flex justify-center gap-3">
                {[1, 2, 3, 4, 5].map(rating => (
                  <button
                    key={rating}
                    onClick={() => setSessionRating(rating)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={48}
                      className={rating <= (sessionRating ?? 0) ? 'text-yellow-400 fill-yellow-400' : 'text-muted'}
                    />
                  </button>
                ))}
              </div>
              {sessionRating && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center mt-6 text-muted-foreground"
                >
                  {sessionRating === 5 ? "Love to hear it! 🎉" :
                   sessionRating >= 4 ? "Great! Keep it up 💪" :
                   sessionRating >= 3 ? "Thanks for the feedback" :
                   "We'll work on improving your sessions"}
                </motion.p>
              )}
            </motion.div>
          )}

          {/* Step 5: Additional notes */}
          {step === 'notes' && (
            <motion.div key="notes" {...pageVariants} transition={{ duration: 0.25 }}>
              <h2 className="text-xl font-bold mb-2">Anything else?</h2>
              <p className="text-muted-foreground text-sm mb-6">Let your tutor know anything important (optional)</p>
              <Textarea
                placeholder="e.g. I'm really struggling with Chapter 7, or I have a project due next week..."
                value={additionalNotes}
                onChange={e => setAdditionalNotes(e.target.value)}
                rows={5}
                className="text-sm"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom navigation */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-background border-t border-border">
        <div className="flex gap-3 max-w-lg mx-auto">
          {step !== 'grades' && (
            <Button
              variant="outline"
              onClick={() => setStep(steps[currentStepIndex - 1])}
              className="flex-1"
            >
              Back
            </Button>
          )}

          {step !== 'notes' ? (
            <Button
              className="flex-1 bg-primary hover:bg-primary/90"
              onClick={() => setStep(steps[currentStepIndex + 1])}
              disabled={
                (step === 'grades' && Object.values(grades).some(g => !g)) ||
                (step === 'tests' && hasTest === null) ||
                (step === 'homework' && homeworkDone === undefined)
              }
            >
              Continue <ChevronRight size={16} className="ml-1" />
            </Button>
          ) : (
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? <Loader2 size={16} className="animate-spin mr-2" /> : <CheckCircle size={16} className="mr-2" />}
              Submit Check-in
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
