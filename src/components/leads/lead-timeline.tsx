import {
  User,
  MessageSquare,
  ArrowRight,
  UserCheck,
  CheckSquare,
  Calendar,
  CalendarCheck,
  TrendingUp,
  CheckCircle,
  ShoppingCart,
  Columns2,
  Plus,
} from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials, relativeTime, formatDateTime } from '@/lib/utils'
import type { LeadActivity, LeadActivityType } from '@/types/leads'

// ---------------------------------------------------------------------------
// Activity type config
// ---------------------------------------------------------------------------

const ACTIVITY_CONFIG: Record<
  LeadActivityType,
  { icon: React.ElementType; color: string; bg: string }
> = {
  lead_created: {
    icon: Plus,
    color: 'var(--lux-gold)',
    bg: 'rgba(212,175,55,0.12)',
  },
  status_changed: {
    icon: ArrowRight,
    color: '#FFA31F',
    bg: 'rgba(255,138,0,0.12)',
  },
  assigned: {
    icon: UserCheck,
    color: '#60a5fa',
    bg: 'rgba(59,130,246,0.12)',
  },
  note_added: {
    icon: MessageSquare,
    color: 'var(--lux-green)',
    bg: 'var(--lux-green-bg)',
  },
  task_created: {
    icon: CheckSquare,
    color: '#a78bfa',
    bg: 'rgba(139,92,246,0.12)',
  },
  visit_scheduled: {
    icon: Calendar,
    color: '#fb923c',
    bg: 'rgba(251,146,60,0.12)',
  },
  visit_result: {
    icon: CalendarCheck,
    color: '#2dd4bf',
    bg: 'rgba(45,212,191,0.12)',
  },
  negotiation_opened: {
    icon: TrendingUp,
    color: '#818cf8',
    bg: 'rgba(129,140,248,0.12)',
  },
  negotiation_closed: {
    icon: CheckCircle,
    color: 'var(--lux-success)',
    bg: 'var(--lux-green-bg)',
  },
  sale_created: {
    icon: ShoppingCart,
    color: '#D4AF37',
    bg: 'rgba(212,175,55,0.15)',
  },
  stage_changed: {
    icon: Columns2,
    color: 'var(--lux-t-500)',
    bg: 'rgba(255,255,255,0.06)',
  },
}

const FALLBACK_CONFIG = {
  icon: User,
  color: 'var(--lux-t-500)',
  bg: 'rgba(255,255,255,0.06)',
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface LeadTimelineProps {
  activities: LeadActivity[]
}

export function LeadTimeline({ activities }: LeadTimelineProps) {
  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          <Calendar className="h-5 w-5" style={{ color: 'var(--lux-t-400)' }} />
        </div>
        <p className="mt-3 text-sm" style={{ color: 'var(--lux-t-500)' }}>
          Nenhuma atividade registrada.
        </p>
      </div>
    )
  }

  return (
    <div className="relative space-y-0">
      {activities.map((activity, index) => {
        const config = ACTIVITY_CONFIG[activity.type] ?? FALLBACK_CONFIG
        const Icon = config.icon
        const isLast = index === activities.length - 1

        return (
          <div key={activity.id} className="flex gap-3">
            {/* Icon + vertical line */}
            <div className="flex flex-col items-center">
              <div
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: config.bg }}
              >
                <Icon className="h-4 w-4" style={{ color: config.color }} />
              </div>
              {!isLast && (
                <div
                  className="mt-1 w-px flex-1"
                  style={{ backgroundColor: 'var(--lux-border)' }}
                />
              )}
            </div>

            {/* Content */}
            <div className={`min-w-0 flex-1 pb-4 ${isLast ? 'pb-0' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm font-medium leading-tight"
                    style={{ color: 'var(--lux-t-900)' }}
                  >
                    {activity.title}
                  </p>

                  {activity.content && (
                    <p
                      className="mt-1.5 rounded-lg px-3 py-2 text-sm"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.04)',
                        color: 'var(--lux-t-700)',
                        border: '1px solid var(--lux-border-2)',
                      }}
                    >
                      {activity.content}
                    </p>
                  )}
                </div>

                <span
                  className="flex-shrink-0 text-xs"
                  style={{ color: 'var(--lux-t-400)' }}
                  title={formatDateTime(activity.created_at)}
                >
                  {relativeTime(activity.created_at)}
                </span>
              </div>

              {activity.user && (
                <div
                  className="mt-1.5 flex items-center gap-1.5"
                  style={{ color: 'var(--lux-t-500)' }}
                >
                  <Avatar className="h-4 w-4">
                    <AvatarImage src={activity.user.avatar_url ?? undefined} />
                    <AvatarFallback
                      className="text-[8px]"
                      style={{ backgroundColor: 'var(--lux-surface-3)' }}
                    >
                      {getInitials(activity.user.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs">{activity.user.full_name}</span>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
