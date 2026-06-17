import type { UserRole } from '@/types'
import { ROUTES } from './routes'

export interface NavItem {
  label: string
  href: string
  icon: string // Lucide icon name
  roles: UserRole[] // empty = all authenticated roles
  badge?: 'tasks_overdue' | 'notifications' | 'approvals_pending'
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

// Main navigation — same order as UX_BIBLE.md sidebar wireframe
export const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      {
        label: 'Dashboard',
        href: ROUTES.DASHBOARD,
        icon: 'LayoutDashboard',
        roles: [],
      },
      {
        label: 'Leads',
        href: ROUTES.LEADS,
        icon: 'Users',
        roles: [],
      },
      {
        label: 'Pipeline',
        href: ROUTES.PIPELINE,
        icon: 'KanbanSquare',
        roles: [],
      },
      {
        label: 'Tarefas',
        href: ROUTES.TASKS,
        icon: 'CheckSquare',
        roles: [],
        badge: 'tasks_overdue',
      },
      {
        label: 'Visitas',
        href: ROUTES.VISITS,
        icon: 'CalendarDays',
        roles: [],
      },
      {
        label: 'Negociações',
        href: ROUTES.NEGOTIATIONS,
        icon: 'Handshake',
        roles: ['admin', 'seller', 'super_admin'],
        badge: 'approvals_pending',
      },
      {
        label: 'Vendas',
        href: ROUTES.SALES,
        icon: 'Trophy',
        roles: ['admin', 'seller', 'super_admin'],
      },
    ],
  },
  {
    label: 'Análise',
    items: [
      {
        label: 'Relatórios',
        href: ROUTES.REPORTS,
        icon: 'BarChart3',
        roles: ['admin', 'super_admin'],
      },
    ],
  },
  {
    label: 'Sistema',
    items: [
      {
        label: 'Configurações',
        href: ROUTES.SETTINGS,
        icon: 'Settings',
        roles: ['admin', 'super_admin'],
      },
    ],
  },
]

// Filter nav items for a specific role
export function getNavForRole(role: UserRole): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => item.roles.length === 0 || item.roles.includes(role)
    ),
  })).filter((group) => group.items.length > 0)
}
