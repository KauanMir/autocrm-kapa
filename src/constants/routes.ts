import type { UserRole } from '@/types'

// ---------------------------------------------------------------------------
// Route definitions
// ---------------------------------------------------------------------------

export const ROUTES = {
  // Public
  LOGIN: '/login',
  RESET_PASSWORD: '/reset-password',
  UPDATE_PASSWORD: '/update-password',
  AUTH_CALLBACK: '/auth/callback',

  // App
  DASHBOARD: '/dashboard',
  LEADS: '/leads',
  PIPELINE: '/pipeline',
  TASKS: '/tasks',
  VISITS: '/visits',
  NEGOTIATIONS: '/negotiations',
  SALES: '/sales',
  REPORTS: '/reports',
  NOTIFICATIONS: '/notifications',

  // Settings
  SETTINGS: '/settings',
  SETTINGS_COMPANY: '/settings/company',
  SETTINGS_USERS: '/settings/users',
  SETTINGS_PIPELINE: '/settings/pipeline',
  SETTINGS_NOTIFICATIONS: '/settings/notifications',
  SETTINGS_ACCOUNT: '/settings/account',

  // Error pages
  UNAUTHORIZED: '/unauthorized',
} as const

// Public routes — no auth required
export const PUBLIC_ROUTES: string[] = [
  ROUTES.LOGIN,
  ROUTES.RESET_PASSWORD,
  ROUTES.UPDATE_PASSWORD,
  ROUTES.AUTH_CALLBACK,
]

// Routes restricted to ADMIN and SUPER_ADMIN
export const ADMIN_ONLY_ROUTES: string[] = [
  ROUTES.REPORTS,
  ROUTES.SETTINGS,
  ROUTES.SETTINGS_COMPANY,
  ROUTES.SETTINGS_USERS,
  ROUTES.SETTINGS_PIPELINE,
  ROUTES.SETTINGS_NOTIFICATIONS,
]

// Route accessible by roles (undefined = all authenticated roles)
// Middleware uses longest-prefix matching — more specific entries override parent paths.
export const ROUTE_ROLES: Record<string, UserRole[]> = {
  [ROUTES.REPORTS]: ['admin', 'super_admin'],
  [ROUTES.SETTINGS]: ['admin', 'super_admin'],
  [ROUTES.SETTINGS_COMPANY]: ['admin', 'super_admin'],
  [ROUTES.SETTINGS_USERS]: ['admin', 'super_admin'],
  [ROUTES.SETTINGS_PIPELINE]: ['admin', 'super_admin'],
  [ROUTES.SETTINGS_NOTIFICATIONS]: ['admin', 'super_admin'],
  // Account settings is accessible to ALL roles — overrides the /settings parent restriction
  [ROUTES.SETTINGS_ACCOUNT]: ['super_admin', 'admin', 'sdr', 'seller'],
  [ROUTES.NEGOTIATIONS]: ['admin', 'seller', 'super_admin'],
  [ROUTES.SALES]: ['admin', 'seller', 'super_admin'],
}
