import { createClient } from '@/lib/supabase/server'
import { User, UserRole } from '@/types'
import { redirect } from 'next/navigation'
import { cache } from 'react'

// React cache deduplicates within a single request/render pass
// Layout + page calling getCurrentUser only hits the DB once
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  return data
})

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

export async function requireRole(roles: UserRole[]): Promise<User> {
  const user = await requireAuth()
  if (!roles.includes(user.role)) {
    redirect('/dashboard')
  }
  return user
}

export function getDashboardUrl(role: UserRole): string {
  switch (role) {
    case 'super_admin': return '/admin'
    case 'center_admin': return '/center'
    case 'tutor': return '/tutor'
    default: return '/login'
  }
}
