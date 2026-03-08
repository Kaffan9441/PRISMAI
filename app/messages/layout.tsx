import { requireAuth } from "@/lib/auth"
import { AppLayout } from "@/components/layout/app-layout"

export default async function MessagesLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth()
  return <AppLayout role={user.role}>{children}</AppLayout>
}
