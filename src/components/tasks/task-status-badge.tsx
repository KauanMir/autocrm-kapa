import { Badge } from '@/components/ui/badge'
import type { TaskStatus } from '@/types'

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; variant: 'warning' | 'info' | 'success' | 'secondary' | 'destructive' }
> = {
  pendente: { label: 'Pendente', variant: 'warning' },
  em_andamento: { label: 'Em Andamento', variant: 'info' },
  concluida: { label: 'Concluída', variant: 'success' },
  cancelada: { label: 'Cancelada', variant: 'secondary' },
  atrasada: { label: 'Atrasada', variant: 'destructive' },
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { label, variant } = STATUS_CONFIG[status] ?? STATUS_CONFIG.pendente
  return <Badge variant={variant}>{label}</Badge>
}

export { STATUS_CONFIG }
