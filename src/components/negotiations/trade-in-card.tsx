import { RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import type { NegotiationWithRelations } from '@/types/negotiations'

interface TradeInCardProps {
  deal: NegotiationWithRelations
}

export function TradeInCard({ deal }: TradeInCardProps) {
  if (!deal.trade_in_vehicle && !deal.trade_in_value) return null

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <RefreshCw className="h-4 w-4" />
          Veículo na Troca
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {deal.trade_in_vehicle && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Veículo</span>
            <span className="font-medium">{deal.trade_in_vehicle}</span>
          </div>
        )}
        {deal.trade_in_value !== null && deal.trade_in_value !== undefined && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Valor estimado</span>
            <span className="font-semibold">{formatCurrency(deal.trade_in_value)}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
