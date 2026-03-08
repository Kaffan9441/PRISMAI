"use client"

import { motion } from "framer-motion"
import { Brain, Mail, QrCode, MessageSquare, BookOpen, ClipboardCheck } from "lucide-react"

const features = [
  {
    icon: ClipboardCheck,
    title: "AI Session Notes",
    description: "Tutors speak or type raw notes — Gemini AI formats them into professional parent-facing summaries that follow your center's exact guidelines.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  {
    icon: Brain,
    title: "Manager Approval Workflow",
    description: "Every note goes through a manager review queue. Approve, reject, edit inline, or request an AI rewrite — all before parents see anything.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
  },
  {
    icon: Mail,
    title: "Automated Parent Emails",
    description: "When a session note is approved, parents instantly receive a polished email with the summary, subjects covered, and personalized practice problems.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
  },
  {
    icon: QrCode,
    title: "Student QR Check-in",
    description: "Students scan their personal QR code to self-report grades, upcoming tests, homework status, and session feedback — no login required.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  {
    icon: MessageSquare,
    title: "Team Messaging",
    description: "A built-in Slack-like workspace for your tutoring team. Channels, direct messages, announcements — replace the random phone calls.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
  },
  {
    icon: BookOpen,
    title: "Homework Generator",
    description: "AI generates curriculum-matched practice problems for Math, English, and Science — personalized per student and embedded directly in parent emails.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
    border: "border-teal-500/20",
  },
]

export function Features() {
  return (
    <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
          Everything your center needs,{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            in one platform
          </span>
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Built for how tutoring centers actually work — from the tutor writing notes to the parent reading them.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, i) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`p-6 rounded-2xl border ${feature.border} ${feature.bg} hover:scale-[1.02] transition-transform duration-200`}
            >
              <div className={`w-11 h-11 rounded-xl ${feature.bg} border ${feature.border} flex items-center justify-center mb-4`}>
                <Icon className={feature.color} size={22} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
