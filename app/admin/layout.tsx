import { AppLayout } from "@/components/layout/app-layout"
import { requireRole } from "@/lib/auth"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['super_admin'])
  return <AppLayout role="super_admin">{children}</AppLayout>
}
