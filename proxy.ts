import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/', '/login', '/checkin']

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // Allow public paths and static assets
  if (PUBLIC_PATHS.some(p => path === p || path.startsWith('/checkin/')) || path.startsWith('/api/')) {
    if (user && path === '/login') {
      // Redirect logged-in user directly to their role dashboard
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()
      const roleRedirects: Record<string, string> = {
        super_admin: '/admin',
        center_admin: '/center',
        tutor: '/tutor',
      }
      const dest = profile?.role ? roleRedirects[profile.role] : '/center'
      return NextResponse.redirect(new URL(dest || '/center', request.url))
    }
    return supabaseResponse
  }

  // Not authenticated
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Only fetch role once for all checks below
  const needsRoleCheck = path === '/dashboard' || path.startsWith('/admin') || path.startsWith('/center') || path.startsWith('/tutor')
  if (!needsRoleCheck) return supabaseResponse

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = profile?.role

  // /dashboard — role-based redirect
  if (path === '/dashboard') {
    const roleRedirects: Record<string, string> = {
      super_admin: '/admin',
      center_admin: '/center',
      tutor: '/tutor',
    }
    const dest = role ? roleRedirects[role] : '/login'
    return NextResponse.redirect(new URL(dest || '/login', request.url))
  }

  // Role enforcement
  if (path.startsWith('/admin') && role !== 'super_admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (path.startsWith('/center') && !['super_admin', 'center_admin'].includes(role || '')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (path.startsWith('/tutor') && !['super_admin', 'center_admin', 'tutor'].includes(role || '')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
