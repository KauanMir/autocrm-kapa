'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'

import { createClient } from '@/lib/supabase/client'
import { AuthContext } from '@/contexts/auth-context'
import type { AppSession, Company, UserRole } from '@/types'

interface AuthProviderProps {
  children: React.ReactNode
  /**
   * Initial session hydrated server-side to avoid a loading flash.
   * Pass null if the user is unauthenticated.
   */
  initialSession: AppSession | null
  initialCompany: Company | null
}

export function AuthProvider({
  children,
  initialSession,
  initialCompany,
}: AuthProviderProps) {
  const [session, setSession] = useState<AppSession | null>(initialSession)
  const [company, setCompany] = useState<Company | null>(initialCompany)
  const [isLoading, setIsLoading] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    // Listen for auth state changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, supabaseSession) => {
      if (event === 'SIGNED_OUT' || !supabaseSession) {
        setSession(null)
        setCompany(null)
        return
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        const user: User = supabaseSession.user

        const appSession: AppSession = {
          userId: user.id,
          companyId: (user.app_metadata?.company_id as string) ?? null,
          role: (user.app_metadata?.role as UserRole) ?? 'seller',
          email: user.email ?? '',
          fullName: (user.user_metadata?.full_name as string) ?? '',
          avatarUrl: (user.user_metadata?.avatar_url as string) ?? null,
          isActive: user.app_metadata?.is_active !== false,
        }

        setSession(appSession)

        // Fetch the company if the user has one
        if (appSession.companyId) {
          setIsLoading(true)
          const { data: companyData } = await supabase
            .from('companies')
            .select('*')
            .eq('id', appSession.companyId)
            .single()

          setCompany(companyData ?? null)
          setIsLoading(false)
        }
      }
    })

    return () => subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider
      value={{
        session,
        company,
        isLoading,
        isAuthenticated: session !== null,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
