import { redirect } from 'next/navigation'

import { ROUTES } from '@/constants/routes'

// Root route: always redirect.
// Middleware handles the auth check and sends to /login if unauthenticated.
export default function RootPage() {
  redirect(ROUTES.DASHBOARD)
}
