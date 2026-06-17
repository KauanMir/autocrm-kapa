'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  CheckSquare,
  CalendarDays,
  Handshake,
  Trophy,
  BarChart3,
  Settings,
  Car,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { getNavForRole } from '@/constants/nav'
import { useAuth } from '@/hooks/use-auth'
import type { UserRole } from '@/types'

// Map icon names to Lucide components
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Users,
  KanbanSquare,
  CheckSquare,
  CalendarDays,
  Handshake,
  Trophy,
  BarChart3,
  Settings,
}

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { session } = useAuth()
  const role: UserRole = session?.role ?? 'seller'
  const navGroups = getNavForRole(role)

  return (
    <aside
      className={cn(
        'flex h-full w-52 flex-col border-r border-[var(--lux-line)] lux-sidebar lg:w-60',
        className
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-[var(--lux-line)] px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <Car className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-base font-semibold tracking-tight text-[var(--lux-txt-hi)]">AutoCRM</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="mb-4 px-3">
            {group.label && (
              <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-[var(--lux-t-400)]">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.icon]
                const isActive =
                  pathname === item.href || pathname.startsWith(item.href + '/')

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[var(--lux-gold-bg)] text-[var(--lux-gold)] border-l-2 border-[var(--lux-gold)]'
                          : 'text-[var(--lux-t-500)] hover:bg-[var(--lux-surface-2)] hover:text-[var(--lux-t-900)] border-l-2 border-transparent'
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            isActive ? 'text-[var(--lux-gold)]' : 'text-[var(--lux-t-500)]'
                          )}
                        />
                      )}
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User info at bottom */}
      {session && (
        <div className="border-t border-[var(--lux-line)] px-3 py-3">
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--lux-gold-bg)] text-xs font-semibold text-[var(--lux-gold)] border border-[var(--lux-gold-line)]">
              {session.fullName?.charAt(0).toUpperCase() ?? '?'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--lux-txt-hi)]">{session.fullName}</p>
              <p className="truncate text-xs text-[var(--lux-t-500)]">{session.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
