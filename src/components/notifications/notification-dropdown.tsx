'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { Bell, CheckCheck, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useNotifications } from '@/hooks/use-notifications'
import { markAsRead, markAllAsRead } from '@/actions/notifications'
import { ROUTES } from '@/constants/routes'
import { NotificationItem } from './notification-item'

// ---------------------------------------------------------------------------
// NotificationDropdown
// Self-contained: includes the Bell trigger button + the dropdown content.
// Drop it anywhere — it manages its own state via useNotifications().
// ---------------------------------------------------------------------------

export function NotificationDropdown() {
  const { notifications, unreadCount, isLoading } = useNotifications()
  const [isPending, startTransition] = useTransition()

  function handleMarkAsRead(id: string) {
    startTransition(async () => {
      await markAsRead(id)
    })
  }

  function handleMarkAllAsRead() {
    startTransition(async () => {
      const result = await markAllAsRead()
      if (result.success && result.data.updated > 0) {
        toast.success(
          result.data.updated === 1
            ? '1 notificação marcada como lida'
            : `${result.data.updated} notificações marcadas como lidas`
        )
      }
    })
  }

  return (
    <DropdownMenu>
      {/* ------------------------------------------------------------------ */}
      {/* Trigger — Bell button with unread badge                             */}
      {/* ------------------------------------------------------------------ */}
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={
            unreadCount > 0
              ? `Notificações — ${unreadCount} não lida${unreadCount > 1 ? 's' : ''}`
              : 'Notificações'
          }
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-destructive-foreground"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      {/* ------------------------------------------------------------------ */}
      {/* Content                                                             */}
      {/* ------------------------------------------------------------------ */}
      <DropdownMenuContent
        align="end"
        sideOffset={4}
        className="w-[min(24rem,calc(100vw-1rem))] p-0 bg-[var(--lux-card)] border-[var(--lux-line)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Notificações</span>
            {unreadCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold leading-none text-primary-foreground">
                {unreadCount}
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-1 text-xs transition-colors disabled:opacity-50"
            style={{ color: 'var(--lux-t-400)' }}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Marcar todas
            </button>
          )}
        </div>

        <Separator />

        {/* Body */}
        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyNotifications />
        ) : (
          <>
            <div className="max-h-[min(400px,60vh)] overflow-y-auto overscroll-contain">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                />
              ))}
            </div>
            <Separator />
            <Link
              href={ROUTES.NOTIFICATIONS}
              className="flex items-center justify-center gap-1.5 py-2.5 text-xs transition-colors"
            style={{ color: 'var(--lux-t-400)' }}
            >
              Ver todas as notificações
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// ---------------------------------------------------------------------------
// Empty state — extracted to keep the main component readable
// ---------------------------------------------------------------------------

function EmptyNotifications() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      <Bell className="h-9 w-9" style={{ color: 'var(--lux-t-400)', opacity: .4 }} />
      <p className="text-sm font-medium" style={{ color: 'var(--lux-t-600)' }}>Tudo em dia</p>
      <p className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
        Nenhuma notificação no momento
      </p>
    </div>
  )
}
