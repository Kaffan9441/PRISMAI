import { AppLayout } from "@/components/layout/app-layout"
import { requireRole } from "@/lib/auth"

export default async function CenterLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['center_admin', 'super_admin'])
  return <AppLayout role="center_admin">{children}</AppLayout>
}
