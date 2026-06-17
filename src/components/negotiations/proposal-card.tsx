import { ArrowRight, ArrowLeft } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDateTime, getInitials } from '@/lib/utils'
import type { ProposalWithRelations } from '@/types/negotiations'

const PAYMENT_LABELS: Record<string, string> = {
  a_vista: 'À Vista',
  financiamento: 'Financiamento',
  consorcio: 'Consórcio',
  leasing: 'Leasing',
}

interface ProposalCardProps {
  proposal: ProposalWithRelations
}

export function ProposalCard({ proposal }: ProposalCardProps) {
  const isSeller = proposal.direction === 'seller_to_client'

  return (
    <div className={`flex gap-3 ${isSeller ? 'flex-row' : 'flex-row-reverse'}`}>
      {/* Avatar */}
      <div className="shrink-0">
        {proposal.proposed_by_profile ? (
          <Avatar className="h-8 w-8">
            <AvatarImage src={proposal.proposed_by_profile.avatar_url ?? undefined} />
            <AvatarFallback className="text-[10px]">
              {getInitials(proposal.proposed_by_profile.full_name)}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="h-8 w-8 rounded-full bg-muted" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[75%] space-y-1.5 rounded-xl px-3 py-2.5 text-sm ${
          isSeller
            ? 'rounded-tl-none bg-blue-50 dark:bg-blue-950/30'
            : 'rounded-tr-none bg-muted/60'
        }`}
      >
        <div className="flex items-center gap-2">
          <Badge variant={isSeller ? 'info' : 'secondary'} className="text-xs">
            {isSeller ? (
              <>
                <ArrowRight className="mr-1 h-3 w-3" />
                Vendedor → Cliente
              </>
            ) : (
              <>
                <ArrowLeft className="mr-1 h-3 w-3" />
                Cliente → Vendedor
              </>
            )}
          </Badge>
        </div>

        <p className="text-lg font-bold">{formatCurrency(proposal.price)}</p>

        {(proposal.payment_method || proposal.down_payment || proposal.installments) && (
          <div className="space-y-0.5 text-xs text-muted-foreground">
            {proposal.payment_method && (
              <p>{PAYMENT_LABELS[proposal.payment_method] ?? proposal.payment_method}</p>
            )}
            {proposal.down_payment !== null && proposal.down_payment !== undefined && (
              <p>Entrada: {formatCurrency(proposal.down_payment)}</p>
            )}
            {proposal.installments && (
              <p>{proposal.installments}x parcelas</p>
            )}
          </div>
        )}

        {proposal.extras && (
          <p className="text-xs text-muted-foreground">Extras: {proposal.extras}</p>
        )}

        {proposal.notes && (
          <p className="text-xs italic text-muted-foreground">{proposal.notes}</p>
        )}

        <p className="text-xs text-muted-foreground">
          {proposal.proposed_by_profile?.full_name ?? 'Desconhecido'} •{' '}
          {formatDateTime(proposal.created_at)}
        </p>
      </div>
    </div>
  )
}
