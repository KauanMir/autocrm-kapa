import { Badge } from '@/components/ui/badge'
import type { TaskPriority } from '@/types'

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; variant: 'destructive' | 'warning' | 'secondary' }
> = {
  alta: { label: 'Alta', variant: 'destructive' },
  media: { label: 'Média', variant: 'warning' },
  baixa: { label: 'Baixa', variant: 'secondary' },
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const { label, variant } = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.media
  return <Badge variant={variant}>{label}</Badge>
}

export { PRIORITY_CONFIG }
