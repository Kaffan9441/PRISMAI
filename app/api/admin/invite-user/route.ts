import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  // Verify requester is authorized
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (!profile || !['super_admin', 'center_admin'].includes(profile.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { email, fullName, role, centerId } = await request.json()

  const adminClient = await createAdminClient()

  // Create auth user via admin (sends invite email)
  const { data: newUser, error: authError } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/login`,
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  // Create profile row
  await adminClient.from('users').upsert({
    id: newUser.user.id,
    email,
    full_name: fullName,
    role,
    center_id: centerId,
  })

  return NextResponse.json({ success: true, userId: newUser.user.id })
}
