import { Badge } from '@/components/ui/badge'
import type { SaleStatus } from '@/types'

const STATUS_CONFIG: Record<
  SaleStatus,
  { label: string; variant: 'info' | 'warning' | 'success' | 'destructive' | 'default' | 'secondary' }
> = {
  pendente_entrega: { label: 'Pendente Entrega', variant: 'warning' },
  entregue: { label: 'Entregue', variant: 'success' },
  cancelada: { label: 'Cancelada', variant: 'destructive' },
}

export function SaleStatusBadge({ status }: { status: SaleStatus }) {
  const { label, variant } = STATUS_CONFIG[status] ?? STATUS_CONFIG.pendente_entrega
  return <Badge variant={variant}>{label}</Badge>
}

export { STATUS_CONFIG }
