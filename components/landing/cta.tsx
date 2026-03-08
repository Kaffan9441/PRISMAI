"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function CTA() {
  return (
    <section className="py-24 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-3xl mx-auto text-center p-12 rounded-3xl border border-primary/20 bg-primary/5 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-teal-500/5" />
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Ready to transform your center?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join tutoring centers already using PRISMAI to save hours every week, keep parents informed, and give students the accountability they need.
          </p>
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white gap-2 px-8 py-6 text-base rounded-xl">
            <Link href="/login">
              Get Started Free
              <ArrowRight size={18} />
            </Link>
          </Button>
        </div>
      </motion.div>
    </section>
  )
}
