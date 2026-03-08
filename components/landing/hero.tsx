"use client"

import Link from "next/link"
import { ShaderAnimation } from "@/components/ui/shader-animation"
import { TextGenerateEffect } from "@/components/ui/text-generate-effect"
import { NeonButton } from "@/components/ui/neon-button"
import { motion } from "framer-motion"

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Shader background */}
      <div className="absolute inset-0">
        <ShaderAnimation overlay overlayOpacity={0.50} />
      </div>

      {/* Content */}
      <div className="relative z-20 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Wordmark — no pill, just clean type */}
          <p className="text-xs font-bold tracking-[0.35em] uppercase text-white/40 mb-5">
            <span>PRISM</span><span className="text-emerald-400">AI</span>
          </p>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
            The Operating System
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 bg-clip-text text-transparent">
              for Tutoring Centers
            </span>
          </h1>

          {/* Animated subheading */}
          <div className="max-w-2xl mx-auto mb-12">
            <TextGenerateEffect
              words="AI-powered session notes. Parent communication on autopilot. Students held accountable. Tutors empowered. Managers in control."
              className="!font-normal"
              filter={false}
              duration={0.5}
            />
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/login">
              <NeonButton variant="solid" size="lg" className="text-base font-semibold min-w-[160px]">
                Get Started
              </NeonButton>
            </Link>
            <a href="#features">
              <NeonButton variant="ghost" size="lg" className="text-white text-base font-medium min-w-[160px]">
                See How It Works
              </NeonButton>
            </a>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-px h-12 bg-gradient-to-b from-emerald-400/40 to-transparent mx-auto" />
        </motion.div>
      </div>
    </section>
  )
}
