import { Hero } from "@/components/landing/hero"
import { CyberneticBentoGrid } from "@/components/ui/cybernetic-bento-grid"
import { CTA } from "@/components/landing/cta"
import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <span className="text-white font-bold text-xs">P</span>
          </div>
          <span className="font-bold text-lg tracking-tight">PRISM<span className="text-emerald-400">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Features
          </Link>
          <Link
            href="/login"
            className="text-sm px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            Sign In
          </Link>
        </div>
      </nav>

      <Hero />
      <CyberneticBentoGrid />
      <CTA />

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">P</span>
            </div>
            <span>PRISM<span className="text-emerald-400">AI</span></span>
          </div>
          <span>Built for tutoring centers that take education seriously.</span>
        </div>
      </footer>
    </div>
  )
}
