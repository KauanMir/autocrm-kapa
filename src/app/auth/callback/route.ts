import { type NextRequest, NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'

// ---------------------------------------------------------------------------
// Auth callback route — handles:
//   1. Email confirmation (type=signup)
//   2. Password recovery (type=recovery)
//   3. Magic links (type=magiclink)
// Supabase redirects here with a `code` query parameter.
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? ROUTES.DASHBOARD
  const type = searchParams.get('type')

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Password recovery — redirect to update password page
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}${ROUTES.UPDATE_PASSWORD}`)
      }
      // All other flows → dashboard (or intended next URL)
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Something went wrong — redirect to login with error
  return NextResponse.redirect(
    `${origin}${ROUTES.LOGIN}?error=auth_callback_failed`
  )
}
