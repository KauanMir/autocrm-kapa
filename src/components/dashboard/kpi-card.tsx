import Link from 'next/link'
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  CalendarDays,
  Handshake,
  Building2,
  UserCheck,
  LayoutDashboard,
  ListTodo,
  ClipboardList,
  CheckCircle2,
} from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

// Mapa de nomes de ícone → componente Lucide.
// Ícones são resolvidos DENTRO do Client Component para que funções
// nunca atravessem a boundary Server → Client como props.
const ICON_MAP = {
  users:            Users,
  'calendar-days':  CalendarDays,
  handshake:        Handshake,
  'building-2':     Building2,
  'user-check':     UserCheck,
  'layout-dashboard': LayoutDashboard,
  'list-todo':      ListTodo,
  'clipboard-list': ClipboardList,
  'check-circle-2': CheckCircle2,
} as const

export type KpiIconName = keyof typeof ICON_MAP

interface TrendData {
  direction: 'up' | 'down' | 'neutral'
  label: string
  delta: number
}

interface KpiCardProps {
  title: string
  value: number
  iconName: KpiIconName
  href: string
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple'
  trend?: TrendData | null
  subtitle?: string
}

const colorMap = {
  blue:   { icon: 'text-[var(--lux-gold)] bg-[var(--lux-gold-bg)]',         value: 'text-[var(--lux-gold)]' },
  green:  { icon: 'text-[var(--lux-success)] bg-[var(--lux-green-bg)]',      value: 'text-[var(--lux-success)]' },
  amber:  { icon: 'text-[var(--lux-amber)] bg-[var(--lux-amber-bg)]',        value: 'text-[var(--lux-amber)]' },
  red:    { icon: 'text-[var(--lux-red)] bg-[var(--lux-red-bg)]',            value: 'text-[var(--lux-red)]' },
  purple: { icon: 'text-[var(--lux-gold-soft)] bg-[var(--lux-gold-bg)]',     value: 'text-[var(--lux-gold-soft)]' },
}

export function KpiCard({
  title,
  value,
  iconName,
  href,
  color = 'blue',
  trend,
  subtitle,
}: KpiCardProps) {
  const Icon = ICON_MAP[iconName]
  const colors = colorMap[color]


  const TrendIcon =
    trend?.direction === 'up'
      ? TrendingUp
      : trend?.direction === 'down'
        ? TrendingDown
        : Minus

  const trendColor =
    trend?.direction === 'up'
      ? 'text-[var(--lux-success)]'
      : trend?.direction === 'down'
        ? 'text-[var(--lux-red)]'
        : 'text-[var(--lux-t-500)]'

  return (
    <Link href={href} className="block group">
      <Card className="transition-shadow group-hover:shadow-md lux-surface border-[var(--lux-line)]">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--lux-t-500)]">{title}</p>
              <p className="text-3xl font-bold text-[var(--lux-txt-hi)] lux-mono-num">{value.toLocaleString('pt-BR')}</p>
              {subtitle && (
                <p className="text-xs text-[var(--lux-t-400)]">{subtitle}</p>
              )}
            </div>
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', colors.icon)}>
              <Icon className="h-5 w-5" />
            </div>
          </div>

          {trend && (
            <div className={cn('mt-3 flex items-center gap-1 text-xs font-medium', trendColor)}>
              <TrendIcon className="h-3.5 w-3.5" />
              <span>
                {trend.direction === 'neutral'
                  ? `Sem alteração ${trend.label}`
                  : `${trend.direction === 'up' ? '+' : '-'}${trend.delta} ${trend.label}`}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
