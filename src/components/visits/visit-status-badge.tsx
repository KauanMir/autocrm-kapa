import { Badge } from '@/components/ui/badge'
import type { VisitStatus } from '@/types'

const STATUS_CONFIG: Record<
  VisitStatus,
  { label: string; variant: 'warning' | 'info' | 'success' | 'secondary' | 'destructive' | 'default' }
> = {
  agendada: { label: 'Agendada', variant: 'warning' },
  confirmada: { label: 'Confirmada', variant: 'info' },
  realizada: { label: 'Realizada', variant: 'success' },
  nao_compareceu: { label: 'Não Compareceu', variant: 'destructive' },
  cancelada: { label: 'Cancelada', variant: 'secondary' },
  reagendada: { label: 'Reagendada', variant: 'default' },
}

export function VisitStatusBadge({ status }: { status: VisitStatus }) {
  const { label, variant } = STATUS_CONFIG[status] ?? STATUS_CONFIG.agendada
  return <Badge variant={variant}>{label}</Badge>
}

export { STATUS_CONFIG }
