'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Car } from 'lucide-react'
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
} from 'lucide-react'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getNavForRole } from '@/constants/nav'
import { useAuth } from '@/hooks/use-auth'
import type { UserRole } from '@/types'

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

export function MobileNav() {
  const pathname = usePathname()
  const { session } = useAuth()
  const role: UserRole = session?.role ?? 'seller'
  const navGroups = getNavForRole(role)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Abrir menu</span>
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="w-64 p-0 bg-[var(--lux-ink-850)] border-[var(--lux-line)]">
        <SheetHeader className="border-b border-[var(--lux-line)] bg-[var(--lux-surface)] px-4 py-3">
          <SheetTitle asChild>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
                <Car className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-base font-semibold">AutoCRM</span>
            </Link>
          </SheetTitle>
        </SheetHeader>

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
                    pathname === item.href ||
                    pathname.startsWith(item.href + '/')

                  return (
                    <li key={item.href}>
                      <SheetClose asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            'flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-[var(--lux-gold-bg)] text-[var(--lux-gold)] border-l-2 border-[var(--lux-gold)]'
                              : 'text-[var(--lux-t-500)] hover:bg-[var(--lux-surface-2)] hover:text-[var(--lux-t-900)] border-l-2 border-transparent'
                          )}
                        >
                          {Icon && <Icon className="h-4 w-4 shrink-0" />}
                          {item.label}
                        </Link>
                      </SheetClose>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
