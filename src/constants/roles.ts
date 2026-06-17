import type { UserRole, Permission } from '@/types'

// ---------------------------------------------------------------------------
// Role hierarchy (higher index = more permissions)
// ---------------------------------------------------------------------------

export const ROLE_HIERARCHY: UserRole[] = ['seller', 'sdr', 'admin', 'super_admin']

// ---------------------------------------------------------------------------
// Role display labels (Portuguese)
// ---------------------------------------------------------------------------

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Administrador',
  sdr: 'SDR',
  seller: 'Vendedor',
}

// ---------------------------------------------------------------------------
// Permissions granted to each role
// Lower roles inherit their own set; no inheritance between roles.
// ---------------------------------------------------------------------------

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'leads:read', 'leads:write', 'leads:delete', 'leads:assign',
    'pipeline:read', 'pipeline:write', 'pipeline:configure',
    'tasks:read', 'tasks:write',
    'visits:read', 'visits:write',
    'negotiations:read', 'negotiations:write', 'negotiations:approve',
    'sales:read', 'sales:write',
    'reports:read',
    'settings:read', 'settings:write',
    'users:read', 'users:write',
    'company:read', 'company:write',
  ],
  admin: [
    'leads:read', 'leads:write', 'leads:delete', 'leads:assign',
    'pipeline:read', 'pipeline:write', 'pipeline:configure',
    'tasks:read', 'tasks:write',
    'visits:read', 'visits:write',
    'negotiations:read', 'negotiations:write', 'negotiations:approve',
    'sales:read', 'sales:write',
    'reports:read',
    'settings:read', 'settings:write',
    'users:read', 'users:write',
    'company:read', 'company:write',
  ],
  sdr: [
    'leads:read', 'leads:write', 'leads:assign',
    'pipeline:read',
    'tasks:read', 'tasks:write',
    'visits:read', 'visits:write',
    'company:read',
  ],
  seller: [
    'leads:read', 'leads:write',
    'pipeline:read',
    'tasks:read', 'tasks:write',
    'visits:read', 'visits:write',
    'negotiations:read', 'negotiations:write',
    'sales:read',
    'company:read',
  ],
}

// ---------------------------------------------------------------------------
// Role helpers
// ---------------------------------------------------------------------------

export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(requiredRole)
}

export function hasPermission(userRole: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[userRole].includes(permission)
}

export function isAdmin(role: UserRole): boolean {
  return role === 'admin' || role === 'super_admin'
}

export function isSuperAdmin(role: UserRole): boolean {
  return role === 'super_admin'
}

export function isSDR(role: UserRole): boolean {
  return role === 'sdr'
}

export function isSeller(role: UserRole): boolean {
  return role === 'seller'
}
