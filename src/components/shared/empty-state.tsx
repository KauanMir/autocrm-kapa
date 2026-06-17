import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center',
        className
      )}
      style={{ borderColor: 'var(--lux-border)' }}
    >
      {icon && (
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full"
          style={{ background: 'rgba(255,255,255,.06)', color: 'var(--lux-t-400)' }}
        >
          {icon}
        </div>
      )}

      <div className="space-y-1">
        <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-700)' }}>{title}</p>
        {description && (
          <p className="text-xs" style={{ color: 'var(--lux-t-400)' }}>{description}</p>
        )}
      </div>

      {action && (
        <Button
          size="sm"
          variant="outline"
          onClick={action.onClick}
          asChild={!!action.href}
        >
          {action.href ? <a href={action.href}>{action.label}</a> : action.label}
        </Button>
      )}
    </div>
  )
}
