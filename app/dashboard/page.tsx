// This page is handled by middleware — it redirects based on user role.
// If somehow reached directly, redirect to login.
import { redirect } from "next/navigation"

export default function DashboardPage() {
  redirect("/login")
}
