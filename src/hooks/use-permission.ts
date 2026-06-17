'use client'

import { useAuth } from './use-auth'
import {
  hasPermission,
  hasRole,
  isAdmin,
  isSDR,
  isSeller,
  isSuperAdmin,
} from '@/constants/roles'
import type { Permission, UserRole } from '@/types'

export function usePermission() {
  const { session } = useAuth()
  const role = session?.role ?? 'seller'

  return {
    role,
    can: (permission: Permission) => hasPermission(role, permission),
    hasRole: (requiredRole: UserRole) => hasRole(role, requiredRole),
    isAdmin: () => isAdmin(role),
    isSuperAdmin: () => isSuperAdmin(role),
    isSDR: () => isSDR(role),
    isSeller: () => isSeller(role),
  }
}
