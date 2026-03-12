import type { Metadata } from "next"
import { Montserrat, Playfair_Display, Source_Code_Pro } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
})

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
})

const sourceCode = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "PRISMAI — The Operating System for Tutoring Centers",
  description: "AI-powered session notes. Parent communication on autopilot. Students held accountable.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${montserrat.variable} ${playfair.variable} ${sourceCode.variable} antialiased font-sans bg-background text-foreground`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
