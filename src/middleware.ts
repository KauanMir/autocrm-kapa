import { type NextRequest, NextResponse } from 'next/server'

import { updateSession } from '@/lib/supabase/middleware'
import { PUBLIC_ROUTES, ROUTES, ROUTE_ROLES } from '@/constants/routes'
import type { UserRole } from '@/types'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // -------------------------------------------------------------------
  // 1. Refresh the Supabase session (rotates tokens if needed)
  // -------------------------------------------------------------------
  const { supabaseResponse, user } = await updateSession(request)

  // -------------------------------------------------------------------
  // 2. Public routes — no auth required
  // -------------------------------------------------------------------
  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  )

  // -------------------------------------------------------------------
  // 3. Unauthenticated user on protected route → redirect to login
  // -------------------------------------------------------------------
  if (!user && !isPublicRoute) {
    const loginUrl = new URL(ROUTES.LOGIN, request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // -------------------------------------------------------------------
  // 4. Authenticated user on public route → redirect to dashboard
  // -------------------------------------------------------------------
  if (user && isPublicRoute) {
    // Allow the auth callback to run (it needs to process the code)
    if (pathname.startsWith(ROUTES.AUTH_CALLBACK)) {
      return supabaseResponse
    }
    return NextResponse.redirect(new URL(ROUTES.DASHBOARD, request.url))
  }

  // -------------------------------------------------------------------
  // 5. Check role-based access for restricted routes
  // -------------------------------------------------------------------
  if (user) {
    const userRole = (user.app_metadata?.role as UserRole) ?? 'seller'
    const isActive = user.app_metadata?.is_active !== false

    // Inactive users are kicked to login regardless of route
    if (!isActive) {
      await supabaseResponse // ensure cookies are applied
      const loginUrl = new URL(ROUTES.LOGIN, request.url)
      loginUrl.searchParams.set('error', 'account_disabled')
      return NextResponse.redirect(loginUrl)
    }

    // Check role-based access using longest-prefix matching.
    // More specific entries (e.g. /settings/account) override parent paths (/settings).
    const match = Object.entries(ROUTE_ROLES)
      .filter(([route]) => pathname === route || pathname.startsWith(route + '/'))
      .sort((a, b) => b[0].length - a[0].length)[0]

    if (match && !match[1].includes(userRole)) {
      return NextResponse.redirect(new URL(ROUTES.UNAUTHORIZED, request.url))
    }
  }

  return supabaseResponse
}

// Run middleware on all routes except Next.js internals and static assets
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
