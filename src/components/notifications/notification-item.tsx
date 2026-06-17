'use client'

import Link from 'next/link'
import {
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldAlert,
  TrendingDown,
  Trophy,
  UserCheck,
  UserPlus,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { relativeTime } from '@/lib/utils'
import type { Notification, NotificationType } from '@/types'

// ---------------------------------------------------------------------------
// Icon and color maps per notification type
// ---------------------------------------------------------------------------

const ICON_MAP: Record<NotificationType, React.ElementType> = {
  new_lead:         UserPlus,
  task_overdue:     Clock,
  visit_today:      Calendar,
  approval_needed:  ShieldAlert,
  lead_assigned:    UserCheck,
  visit_result:     CheckCircle2,
  negotiation_lost: TrendingDown,
  sale_closed:      Trophy,
  system:           Bell,
}

const ICON_COLOR: Record<NotificationType, string> = {
  new_lead:         'text-blue-500',
  task_overdue:     'text-destructive',
  visit_today:      'text-orange-500',
  approval_needed:  'text-yellow-500',
  lead_assigned:    'text-green-500',
  visit_result:     'text-teal-500',
  negotiation_lost: 'text-red-400',
  sale_closed:      'text-emerald-500',
  system:           'text-muted-foreground',
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface NotificationItemProps {
  notification: Notification
  onMarkAsRead?: (id: string) => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function NotificationItem({ notification, onMarkAsRead }: NotificationItemProps) {
  const { id, type, title, body, action_url, is_read, created_at } = notification

  const Icon = (ICON_MAP[type] ?? Bell) as React.ElementType

  function handleClick() {
    if (!is_read) onMarkAsRead?.(id)
  }

  const itemClass = cn(
    'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50',
    !is_read && 'bg-accent/20'
  )

  const inner = (
    <>
      {/* Icon */}
      <span className={cn('mt-0.5 shrink-0', ICON_COLOR[type])}>
        <Icon className="h-4 w-4" aria-hidden />
      </span>

      {/* Text */}
      <span className="min-w-0 flex-1 space-y-0.5">
        <span
          className={cn(
            'block truncate text-sm',
            is_read ? 'text-muted-foreground' : 'font-medium text-foreground'
          )}
        >
          {title}
        </span>
        {body && (
          <span className="line-clamp-2 block text-xs text-muted-foreground">
            {body}
          </span>
        )}
        <span className="block text-[11px] text-muted-foreground/60">
          {relativeTime(created_at)}
        </span>
      </span>

      {/* Unread dot */}
      {!is_read && (
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
          aria-hidden
        />
      )}
    </>
  )

  if (action_url) {
    return (
      <Link href={action_url} onClick={handleClick} className={itemClass}>
        {inner}
      </Link>
    )
  }

  return (
    <button type="button" onClick={handleClick} className={itemClass}>
      {inner}
    </button>
  )
}
