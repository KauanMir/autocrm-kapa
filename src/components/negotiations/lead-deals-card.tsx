'use client'

import Link from 'next/link'
import { Plus, Handshake, Car } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DealStatusBadge } from './deal-status-badge'
import { DealFormDialog } from './deal-form-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { formatCurrency, relativeTime } from '@/lib/utils'
import type { NegotiationWithRelations } from '@/types/negotiations'
import type { SellerOption } from '@/types/leads'

interface LeadDealsCardProps {
  deals: NegotiationWithRelations[]
  leadId: string
  leadName: string
  sellers: SellerOption[]
  currentUserId: string
  isAdmin: boolean
}

export function LeadDealsCard({
  deals,
  leadId,
  leadName,
  sellers,
  currentUserId,
  isAdmin,
}: LeadDealsCardProps) {
  const active = deals.filter((d) => d.status !== 'fechada' && d.status !== 'perdida')
  const closed = deals.filter((d) => d.status === 'fechada' || d.status === 'perdida')

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-semibold">
          Negociações{deals.length > 0 ? ` (${deals.length})` : ''}
        </CardTitle>
        <DealFormDialog
          sellers={sellers}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          defaultLeadId={leadId}
          defaultLeadName={leadName}
          trigger={
            <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Nova negociação
            </Button>
          }
        />
      </CardHeader>
      <CardContent>
        {deals.length === 0 ? (
          <EmptyState
            icon={<Handshake className="h-5 w-5" />}
            title="Nenhuma negociação"
            description="Inicie a primeira negociação para este lead."
          />
        ) : (
          <div className="space-y-1">
            {active.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Em andamento</p>
                <div className="divide-y">
                  {active.map((deal) => (
                    <Link
                      key={deal.id}
                      href={`/negotiations/${deal.id}`}
                      className="flex items-center justify-between gap-2 py-3 first:pt-0 hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 text-sm font-medium">
                          <Car className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          {deal.vehicle}
                        </p>
                        <p className="text-xs text-muted-foreground">{relativeTime(deal.created_at)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sm font-semibold">
                          {formatCurrency(deal.proposed_price)}
                        </span>
                        <DealStatusBadge status={deal.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {closed.length > 0 && (
              <div className="space-y-1 pt-2">
                {active.length > 0 && (
                  <p className="text-xs font-medium text-muted-foreground">Histórico</p>
                )}
                <div className="divide-y">
                  {closed.map((deal) => (
                    <Link
                      key={deal.id}
                      href={`/negotiations/${deal.id}`}
                      className="flex items-center justify-between gap-2 py-3 first:pt-0 hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
                          <Car className="h-3.5 w-3.5 shrink-0" />
                          {deal.vehicle}
                        </p>
                        <p className="text-xs text-muted-foreground">{relativeTime(deal.created_at)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sm font-semibold">
                          {formatCurrency(deal.final_price ?? deal.proposed_price)}
                        </span>
                        <DealStatusBadge status={deal.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
