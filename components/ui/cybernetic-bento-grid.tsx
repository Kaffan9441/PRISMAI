"use client"

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import {
  ClipboardCheck,
  Brain,
  Mail,
  QrCode,
  MessageSquare,
  BookOpen,
  Sparkles,
  CheckCircle,
  Star,
} from 'lucide-react'

interface BentoItemProps {
  className?: string
  children: React.ReactNode
}

function BentoItem({ className, children }: BentoItemProps) {
  const itemRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const item = itemRef.current
    if (!item) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = item.getBoundingClientRect()
      item.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
      item.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
    }

    item.addEventListener('mousemove', handleMouseMove)
    return () => item.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div ref={itemRef} className={cn('bento-item', className)}>
      {children}
    </div>
  )
}

export function CyberneticBentoGrid() {
  return (
    <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
          Everything your center needs,{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            in one platform
          </span>
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Built for how tutoring centers actually work — from the tutor writing notes to the parent reading them.
        </p>
      </div>

      <div className="bento-grid">
        {/* Row 1–2: AI Session Notes (large, spans 2 cols × 2 rows) */}
        <BentoItem className="col-span-2 row-span-2">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center mb-4">
                <ClipboardCheck className="text-emerald-400" size={22} />
              </div>
              <h2 className="text-xl font-bold text-white">AI Session Notes</h2>
              <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
                Tutors speak or type raw notes in any format. PRISMAI formats them into professional parent-facing summaries following your center&apos;s exact guidelines — in seconds.
              </p>
            </div>
            <div className="mt-6 rounded-xl bg-background/60 border border-border p-4 space-y-3 text-xs text-muted-foreground font-mono">
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 shrink-0 font-semibold">RAW</span>
                <span className="opacity-70 leading-relaxed">&ldquo;worked on quadratic equations, student struggled with factoring but got it by end&rdquo;</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-start gap-2">
                <Sparkles size={12} className="text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-foreground/80 leading-relaxed">Today Aiden made strong progress on quadratic equations. With focused practice, he successfully mastered factoring — a key algebra skill that will serve him well going forward.</span>
              </div>
            </div>
          </div>
        </BentoItem>

        {/* Row 1, Col 3: Manager Approval */}
        <BentoItem>
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center mb-3">
            <Brain className="text-violet-400" size={20} />
          </div>
          <h2 className="text-base font-bold text-white">Manager Approval</h2>
          <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
            Every note passes through a review queue before parents see it. Approve, reject, or AI-rewrite inline.
          </p>
        </BentoItem>

        {/* Row 1, Col 4: Parent Emails */}
        <BentoItem>
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/20 flex items-center justify-center mb-3">
            <Mail className="text-blue-400" size={20} />
          </div>
          <h2 className="text-base font-bold text-white">Automated Parent Emails</h2>
          <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
            Approved sessions trigger polished parent emails instantly — with session summaries and practice problems.
          </p>
        </BentoItem>

        {/* Row 2, Col 3: QR Check-in */}
        <BentoItem>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center mb-3">
            <QrCode className="text-cyan-400" size={20} />
          </div>
          <h2 className="text-base font-bold text-white">Student QR Check-in</h2>
          <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
            Students scan their personal QR to self-report grades, upcoming tests, and homework — no login required.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: 'Grades reported', icon: <Star size={10} className="text-yellow-400" /> },
              { label: 'Homework tracked', icon: <CheckCircle size={10} className="text-emerald-400" /> },
              { label: 'Tests flagged', icon: <CheckCircle size={10} className="text-orange-400" /> },
            ].map(({ label, icon }) => (
              <div key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground bg-background/40 border border-border rounded-full px-2.5 py-1">
                {icon}
                <span>{label}</span>
              </div>
            ))}
          </div>
        </BentoItem>

        {/* Row 2, Col 4: Homework Generator */}
        <BentoItem>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center mb-3">
            <BookOpen className="text-indigo-400" size={20} />
          </div>
          <h2 className="text-base font-bold text-white">Homework Generator</h2>
          <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">
            AI generates curriculum-matched practice problems per student — embedded directly in parent emails.
          </p>
        </BentoItem>

        {/* Row 3: Team Messaging (full width) */}
        <BentoItem className="col-span-4">
          <div className="flex items-center gap-6">
            <div className="w-12 h-12 rounded-xl bg-teal-500/15 border border-teal-500/20 flex items-center justify-center shrink-0">
              <MessageSquare className="text-teal-400" size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-bold text-white">Team Messaging</h2>
              <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
                Built-in Slack-like workspace with channels, DMs, and announcements. Replace the random phone calls with organized team communication — all inside PRISMAI.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-3 shrink-0">
              {['#general', '#announcements', '#math-team'].map(ch => (
                <span key={ch} className="text-xs text-teal-400/80 bg-teal-500/10 border border-teal-500/20 rounded-full px-3 py-1 font-mono">
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </BentoItem>
      </div>
    </section>
  )
}
