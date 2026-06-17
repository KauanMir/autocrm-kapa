'use client'

import { Plus, CalendarDays } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { VisitCard } from './visit-card'
import { VisitFormDialog } from './visit-form-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import type { VisitWithRelations } from '@/types/visits'
import type { SellerOption } from '@/types/leads'

interface LeadVisitsCardProps {
  visits: VisitWithRelations[]
  leadId: string
  leadName: string
  sellers: SellerOption[]
}

export function LeadVisitsCard({ visits, leadId, leadName, sellers }: LeadVisitsCardProps) {
  // Sort: upcoming first, then past by most recent
  const upcoming = visits.filter(
    (v) => v.status !== 'realizada' && v.status !== 'cancelada' && v.status !== 'nao_compareceu'
  )
  const past = visits.filter(
    (v) => v.status === 'realizada' || v.status === 'cancelada' || v.status === 'nao_compareceu'
  )

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-semibold">
          Visitas{visits.length > 0 ? ` (${visits.length})` : ''}
        </CardTitle>
        <VisitFormDialog
          sellers={sellers}
          defaultLeadId={leadId}
          defaultLeadName={leadName}
          trigger={
            <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Agendar visita
            </Button>
          }
        />
      </CardHeader>
      <CardContent>
        {visits.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-5 w-5" />}
            title="Nenhuma visita"
            description="Agende a primeira visita para este lead."
          />
        ) : (
          <div className="space-y-1">
            {upcoming.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Próximas visitas</p>
                <div className="divide-y">
                  {upcoming.map((v) => (
                    <div key={v.id} className="py-4 first:pt-0">
                      <VisitCard visit={v} showLead={false} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {past.length > 0 && (
              <div className="space-y-1 pt-2">
                {upcoming.length > 0 && (
                  <p className="text-xs font-medium text-muted-foreground">Histórico</p>
                )}
                <div className="divide-y">
                  {past.map((v) => (
                    <div key={v.id} className="py-4 first:pt-0">
                      <VisitCard visit={v} showLead={false} />
                    </div>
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
