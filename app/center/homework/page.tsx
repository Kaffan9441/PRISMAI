"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { Sparkles, Loader2, Copy, CheckCheck, BookOpen } from "lucide-react"
import { HomeworkProblem } from "@/types"

const GRADES = ["6th Grade", "7th Grade", "8th Grade", "9th Grade", "10th Grade", "11th Grade", "12th Grade"]
const SUBJECTS = ["Math", "English", "Science", "History", "SAT Prep", "ACT Prep"]
const DIFFICULTIES = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
  { label: "Mixed", value: "mixed" },
]
const COUNTS = [3, 5, 10]

export default function HomeworkGeneratorPage() {
  const [form, setForm] = useState({
    grade: "10th Grade",
    subjects: ["Math"] as string[],
    topics: "",
    count: 5,
    difficulty: "mixed" as string,
  })
  const [problems, setProblems] = useState<HomeworkProblem[]>([])
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const toggleSubject = (subject: string) => {
    setForm(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }))
  }

  const generate = async () => {
    if (form.subjects.length === 0) { toast.error("Select at least one subject"); return }
    setLoading(true)

    try {
      const res = await fetch('/api/ai/generate-homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const { problems: generated, error } = await res.json()
      if (error) throw new Error(error)
      setProblems(generated)
      toast.success(`Generated ${generated.length} practice problems!`)
    } catch (err: unknown) {
      toast.error((err as Error).message || "Generation failed")
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    const text = problems.map((p, i) =>
      `${i + 1}. [${p.subject} - ${p.difficulty}]\n${p.question}${p.hint ? `\nHint: ${p.hint}` : ''}`
    ).join('\n\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success("Copied to clipboard!")
  }

  const difficultyColors: Record<string, string> = {
    easy: "text-green-400 border-green-500/20",
    medium: "text-yellow-400 border-yellow-500/20",
    hard: "text-red-400 border-red-500/20",
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Homework Generator</h1>
        <p className="text-muted-foreground text-sm mt-1">AI generates curriculum-matched practice problems</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          {/* Grade */}
          <div className="space-y-2">
            <Label>Grade</Label>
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

          {/* Subjects */}
          <div className="space-y-2">
            <Label>Subjects</Label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {SUBJECTS.map(subject => (
                <div key={subject} className="flex items-center gap-1.5">
                  <Checkbox
                    id={`hw-${subject}`}
                    checked={form.subjects.includes(subject)}
                    onCheckedChange={() => toggleSubject(subject)}
                  />
                  <Label htmlFor={`hw-${subject}`} className="font-normal cursor-pointer text-xs">{subject}</Label>
                </div>
              ))}
            </div>
          </div>

          {/* Topics */}
          <div className="space-y-2">
            <Label htmlFor="topics">Topics (optional)</Label>
            <Textarea
              id="topics"
              placeholder="e.g. quadratic equations, linear functions — leave blank to use subjects"
              value={form.topics}
              onChange={e => setForm(p => ({ ...p, topics: e.target.value }))}
              rows={2}
              className="text-sm"
            />
          </div>

          {/* Count + Difficulty */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Number of Problems</Label>
              <div className="flex gap-2">
                {COUNTS.map(count => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, count }))}
                    className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${
                      form.count === count
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <div className="flex flex-wrap gap-2">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, difficulty: d.value }))}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                      form.difficulty === d.value
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button
            onClick={generate}
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {loading ? (
              <><Loader2 size={16} className="animate-spin mr-2" />Generating...</>
            ) : (
              <><Sparkles size={16} className="mr-2" />Generate {form.count} Problems</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {problems.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              <BookOpen size={18} className="inline mr-2 text-primary" />
              {problems.length} Practice Problems
            </h2>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <CheckCheck size={14} className="mr-1.5 text-green-400" /> : <Copy size={14} className="mr-1.5" />}
              {copied ? 'Copied!' : 'Copy All'}
            </Button>
          </div>

          <div className="space-y-3">
            {problems.map((problem, i) => (
              <Card key={i}>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-muted-foreground text-sm font-medium">#{i + 1}</span>
                    <Badge variant="outline" className="text-xs">{problem.subject}</Badge>
                    <Badge variant="outline" className={`text-xs ${difficultyColors[problem.difficulty] ?? ''}`}>
                      {problem.difficulty}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed mb-3">{problem.question}</p>
                  {problem.hint && (
                    <div className="text-xs text-primary/80 bg-primary/5 rounded-lg px-3 py-2 border border-primary/20">
                      💡 Hint: {problem.hint}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
