import { AppLayout } from "@/components/layout/app-layout"
import { requireRole } from "@/lib/auth"

export default async function TutorLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['tutor', 'center_admin', 'super_admin'])
  return <AppLayout role="tutor">{children}</AppLayout>
}
