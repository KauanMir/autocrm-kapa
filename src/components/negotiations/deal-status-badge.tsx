import { Badge } from '@/components/ui/badge'
import type { NegotiationStatus } from '@/types'

const STATUS_CONFIG: Record<
  NegotiationStatus,
  { label: string; variant: 'info' | 'warning' | 'success' | 'destructive' | 'default' | 'secondary' }
> = {
  aberta: { label: 'Aberta', variant: 'info' },
  aguardando_aprovacao: { label: 'Ag. Aprovação', variant: 'warning' },
  aprovada: { label: 'Aprovada', variant: 'success' },
  recusada: { label: 'Recusada', variant: 'destructive' },
  fechada: { label: 'Fechada', variant: 'default' },
  perdida: { label: 'Perdida', variant: 'secondary' },
}

export function DealStatusBadge({ status }: { status: NegotiationStatus }) {
  const { label, variant } = STATUS_CONFIG[status] ?? STATUS_CONFIG.aberta
  return <Badge variant={variant}>{label}</Badge>
}

export { STATUS_CONFIG }
