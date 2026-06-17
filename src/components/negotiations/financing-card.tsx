import { CreditCard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatCurrency } from '@/lib/utils'
import type { NegotiationWithRelations } from '@/types/negotiations'

const PAYMENT_LABELS: Record<string, string> = {
  a_vista: 'À Vista',
  financiamento: 'Financiamento',
  consorcio: 'Consórcio',
  leasing: 'Leasing',
}

interface FinancingCardProps {
  deal: NegotiationWithRelations
}

export function FinancingCard({ deal }: FinancingCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <CreditCard className="h-4 w-4" />
          Pagamento e Valores
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Forma de pagamento</span>
          <span className="font-medium">
            {PAYMENT_LABELS[deal.payment_method] ?? deal.payment_method}
          </span>
        </div>

        {deal.list_price && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Preço tabela</span>
            <span>{formatCurrency(deal.list_price)}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Valor proposto</span>
          <span className="font-semibold">{formatCurrency(deal.proposed_price)}</span>
        </div>

        {deal.discount_percent !== null && deal.discount_percent !== undefined && deal.discount_percent > 0 && (
          <div className="flex items-center justify-between text-amber-600">
            <span>Desconto</span>
            <span>
              {deal.discount_percent.toFixed(1)}%
              {deal.discount_amount ? ` (${formatCurrency(deal.discount_amount)})` : ''}
            </span>
          </div>
        )}

        {deal.final_price && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="font-medium">Valor final</span>
              <span className="text-lg font-bold text-green-600">
                {formatCurrency(deal.final_price)}
              </span>
            </div>
          </>
        )}

        {(deal.down_payment !== null && deal.down_payment !== undefined) && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Entrada</span>
              <span>{formatCurrency(deal.down_payment)}</span>
            </div>
          </>
        )}

        {deal.installments && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Parcelas</span>
            <span>{deal.installments}x</span>
          </div>
        )}

        {deal.extras_included && (
          <>
            <Separator />
            <div className="space-y-0.5">
              <p className="text-muted-foreground">Extras incluídos</p>
              <p className="text-xs">{deal.extras_included}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
