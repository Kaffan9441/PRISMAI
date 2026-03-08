"use client"

import { NavBar } from "@/components/ui/tubelight-navbar"
import { UserRole } from "@/types"
import {
  Home,
  Users,
  FileText,
  MessageSquare,
  Settings,
  BookOpen,
  PlusCircle,
  Building2,
  GraduationCap,
  type LucideIcon,
} from "lucide-react"

interface AppLayoutProps {
  children: React.ReactNode
  role: UserRole
}

const navItemsByRole: Record<UserRole, { name: string; url: string; icon: LucideIcon }[]> = {
  super_admin: [
    { name: "Platform", url: "/admin", icon: Building2 },
    { name: "Centers", url: "/admin/centers", icon: GraduationCap },
    { name: "Messages", url: "/messages", icon: MessageSquare },
    { name: "Settings", url: "/admin/settings", icon: Settings },
  ],
  center_admin: [
    { name: "Home", url: "/center", icon: Home },
    { name: "Students", url: "/center/students", icon: Users },
    { name: "Sessions", url: "/center/sessions/pending", icon: FileText },
    { name: "Messages", url: "/messages", icon: MessageSquare },
    { name: "Homework", url: "/center/homework", icon: BookOpen },
    { name: "Settings", url: "/center/settings", icon: Settings },
  ],
  tutor: [
    { name: "Home", url: "/tutor", icon: Home },
    { name: "Students", url: "/tutor/students", icon: Users },
    { name: "New Session", url: "/tutor/sessions/new", icon: PlusCircle },
    { name: "Sessions", url: "/tutor/sessions", icon: FileText },
    { name: "Messages", url: "/messages", icon: MessageSquare },
  ],
}

export function AppLayout({ children, role }: AppLayoutProps) {
  const navItems = navItemsByRole[role]

  return (
    <div className="min-h-screen bg-background">
      <NavBar items={navItems} />
      {/* Content — padded for navbar */}
      <main className="pt-20 pb-24 sm:pb-8 px-4 sm:px-6 max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  )
}
