import { TrendingDown, TrendingUp } from 'lucide-react'

interface ReportKpiCardProps {
  title: string
  value: number | string
  subtitle?: string
  trend?: number | null
  trendLabel?: string
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'default'
}

const COLOR_MAP: Record<string, { value: string; bg: string; border: string }> = {
  blue:    { value: '#60a5fa', bg: 'rgba(96,165,250,.10)', border: 'rgba(96,165,250,.22)' },
  green:   { value: 'var(--lux-green)', bg: 'rgba(39,199,95,.10)', border: 'var(--lux-green-line)' },
  amber:   { value: 'var(--lux-amber)', bg: 'rgba(255,138,0,.10)', border: 'var(--lux-amber-line)' },
  red:     { value: 'var(--lux-red)', bg: 'rgba(255,46,46,.10)', border: 'var(--lux-red-line)' },
  purple:  { value: '#a78bfa', bg: 'rgba(167,139,250,.10)', border: 'rgba(167,139,250,.22)' },
  default: { value: 'var(--lux-t-900)', bg: 'rgba(255,255,255,.06)', border: 'var(--lux-border)' },
}

export function ReportKpiCard({
  title,
  value,
  subtitle,
  trend,
  trendLabel,
  color = 'default',
}: ReportKpiCardProps) {
  const c = COLOR_MAP[color] ?? COLOR_MAP.default
  const displayValue = typeof value === 'number' ? value.toLocaleString('pt-BR') : value

  const trendColor =
    trend === undefined || trend === null || trend === 0
      ? 'var(--lux-t-400)'
      : trend > 0
        ? 'var(--lux-green)'
        : 'var(--lux-red)'

  const TrendIcon = trend && trend > 0 ? TrendingUp : TrendingDown

  return (
    <div
      className="rounded-xl border p-5"
      style={{
        background: color !== 'default'
          ? `linear-gradient(180deg, ${c.bg}, rgba(0,0,0,0)), var(--lux-card)`
          : 'var(--lux-card)',
        borderColor: c.border,
        boxShadow: 'var(--lux-shadow-sm)',
      }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}
      >
        {title}
      </p>
      <p className="mt-1.5 text-3xl font-black" style={{ color: c.value, lineHeight: 1 }}>
        {displayValue}
      </p>
      {subtitle && (
        <p className="mt-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>
          {subtitle}
        </p>
      )}
      {trend !== undefined && trend !== null && (
        <div className="mt-2 flex items-center gap-1 text-xs font-semibold" style={{ color: trendColor }}>
          <TrendIcon className="h-3.5 w-3.5" />
          <span>
            {trend > 0 ? '+' : ''}{trend} {trendLabel ?? ''}
          </span>
        </div>
      )}
    </div>
  )
}
