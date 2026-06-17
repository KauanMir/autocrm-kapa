import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

import type { Database } from '@/types/database.types'

// Workaround: explicit return type needed to help TypeScript resolve the generic
// SupabaseClient<Database> properly through async call chains.
// The TS2322 error on the return statement is cosmetic — runtime is correct.
type DbClient = SupabaseClient<Database, 'public'>

// ---------------------------------------------------------------------------
// Server client — for use in Server Components and Server Actions.
// cookies() in Next.js 15 is async — always await it.
// ---------------------------------------------------------------------------

export async function createClient(): Promise<DbClient> {
  const cookieStore = await cookies()

  // The `as unknown as DbClient` cast bridges a generic param mismatch between
  // createServerClient's return type and SupabaseClient's type parameters.
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component — cookies are read-only.
            // Session refresh will be handled by the middleware.
          }
        },
      },
    }
  ) as unknown as DbClient
}

// ---------------------------------------------------------------------------
// Admin client — uses service_role key, bypasses RLS.
// Only for trusted server-side operations (user management, batch ops).
// NEVER expose to the client.
// ---------------------------------------------------------------------------

// createAdminClient uses the plain @supabase/supabase-js client (no SSR/cookies).
// @supabase/ssr's createServerClient reads auth cookies and sends the user JWT
// as Authorization, which makes PostgREST apply RLS even when the service_role
// key is passed — defeating the purpose. The plain client sends the service_role
// key as Authorization directly, which bypasses RLS entirely.
export function createAdminClient(): DbClient {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  ) as unknown as DbClient
}
