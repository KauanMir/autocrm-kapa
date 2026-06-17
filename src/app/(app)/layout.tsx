import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

import { createClient } from '@/lib/supabase/server'
import { AuthProvider } from '@/providers/auth-provider'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { ErrorBoundary } from '@/components/shared/error-boundary'
import { ROUTES } from '@/constants/routes'
import type { AppSession, Company, UserRole } from '@/types'

// ---------------------------------------------------------------------------
// App layout — wraps every protected page.
// Loads session and company server-side to avoid client-side loading flash.
// ---------------------------------------------------------------------------

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  // Verify the session (getUser() validates the JWT against Supabase)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect(ROUTES.LOGIN)
  }

  // Build the AppSession from JWT claims (no extra DB query needed)
  const session = buildSession(user)

  // Load the company if the user has one
  let company: Company | null = null
  if (session.companyId) {
    const { data } = await supabase
      .from('companies')
      .select('*')
      .eq('id', session.companyId)
      .single()

    company = (data ?? null) as Company | null
  }

  return (
    <AuthProvider initialSession={session} initialCompany={company}>
      <div className="flex h-screen overflow-hidden">
        {/* Desktop sidebar */}
        <Sidebar className="hidden md:flex" />

        {/* Main content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-muted/30 lux-page-shell p-4 lg:p-6">
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </AuthProvider>
  )
}

function buildSession(user: User): AppSession {
  return {
    userId: user.id,
    companyId: (user.app_metadata?.company_id as string) ?? null,
    role: (user.app_metadata?.role as UserRole) ?? 'seller',
    email: user.email ?? '',
    fullName:
      (user.user_metadata?.full_name as string) ??
      (user.email?.split('@')[0] ?? 'Usuário'),
    avatarUrl: (user.user_metadata?.avatar_url as string) ?? null,
    isActive: user.app_metadata?.is_active !== false,
  }
}
