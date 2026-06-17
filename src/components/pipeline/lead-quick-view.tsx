'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  ExternalLink,
  Edit,
  ArrowRightLeft,
  XCircle,
  Phone,
  Mail,
  Car,
  DollarSign,
  MapPin,
  Flame,
  Clock,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { LeadStatusBadge } from '@/components/leads/lead-status-badge'
import { LeadOriginBadge } from '@/components/leads/lead-origin-badge'
import { LeadTimeline } from '@/components/leads/lead-timeline'
import { AssignLeadDialog } from '@/components/leads/assign-lead-dialog'
import { LoseLeadDialog } from '@/components/leads/lose-lead-dialog'
import { fetchActivitiesForQuickView } from '@/actions/pipeline'
import { formatCurrency, relativeTime } from '@/lib/utils'
import type { LeadWithRelations, LeadActivity } from '@/types/leads'
import type { SellerOption } from '@/types/leads'

const URGENCY_LABELS = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
}

const URGENCY_COLORS = {
  alta: 'text-red-600',
  media: 'text-amber-600',
  baixa: 'text-green-600',
}

const PAYMENT_LABELS: Record<string, string> = {
  a_vista: 'À Vista',
  financiamento: 'Financiamento',
  consorcio: 'Consórcio',
  leasing: 'Leasing',
}

interface LeadQuickViewProps {
  lead: LeadWithRelations | null
  open: boolean
  onOpenChange: (open: boolean) => void
  sellers: SellerOption[]
}

export function LeadQuickView({
  lead,
  open,
  onOpenChange,
  sellers,
}: LeadQuickViewProps) {
  const [activities, setActivities] = useState<LeadActivity[]>([])
  const [loadingActivities, setLoadingActivities] = useState(false)

  // Fetch recent activities when sheet opens
  useEffect(() => {
    if (!lead || !open) return

    setLoadingActivities(true)
    fetchActivitiesForQuickView(lead.id)
      .then((acts) => {
        setActivities(acts)
      })
      .catch(() => {
        setActivities([])
      })
      .finally(() => {
        setLoadingActivities(false)
      })
  }, [lead, open])

  if (!lead) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <SheetTitle className="truncate text-base">{lead.name}</SheetTitle>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <LeadStatusBadge status={lead.status} />
                {lead.origin && <LeadOriginBadge origin={lead.origin} />}
                {lead.urgency && (
                  <span className={`text-xs font-medium ${URGENCY_COLORS[lead.urgency]}`}>
                    <Flame className="mr-0.5 inline h-3 w-3" />
                    {URGENCY_LABELS[lead.urgency]}
                  </span>
                )}
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
          {/* Contact */}
          <div className="space-y-2">
            <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-sm hover:text-primary">
              <Phone className="h-4 w-4 text-muted-foreground" />
              {lead.phone}
            </a>
            {lead.email && (
              <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-sm hover:text-primary">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {lead.email}
              </a>
            )}
          </div>

          {/* Interest */}
          {(lead.interest_vehicle || lead.budget || lead.payment_method) && (
            <>
              <Separator />
              <div className="space-y-2">
                {lead.interest_vehicle && (
                  <div className="flex items-center gap-2 text-sm">
                    <Car className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.interest_vehicle}</span>
                    {lead.interest_year_from && (
                      <span className="text-muted-foreground">
                        ({lead.interest_year_from}
                        {lead.interest_year_to && lead.interest_year_to !== lead.interest_year_from
                          ? `–${lead.interest_year_to}`
                          : ''})
                      </span>
                    )}
                  </div>
                )}
                {lead.budget && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span>{formatCurrency(lead.budget)}</span>
                    {lead.payment_method && (
                      <Badge variant="outline" className="text-xs">
                        {PAYMENT_LABELS[lead.payment_method]}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Stage */}
          {lead.stage && (
            <>
              <Separator />
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Etapa:</span>
                <span
                  className="font-medium"
                  style={{ color: lead.stage.color ?? undefined }}
                >
                  {lead.stage.name}
                </span>
              </div>
            </>
          )}

          {/* Last activity */}
          {lead.last_activity_at && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>Última atividade: {relativeTime(lead.last_activity_at)}</span>
            </div>
          )}

          <Separator />

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="default" size="sm" asChild className="gap-1.5">
              <Link href={`/leads/${lead.id}`} onClick={() => onOpenChange(false)}>
                <ExternalLink className="h-3.5 w-3.5" />
                Abrir Lead
              </Link>
            </Button>

            <Button variant="outline" size="sm" asChild className="gap-1.5">
              <Link href={`/leads/${lead.id}/edit`} onClick={() => onOpenChange(false)}>
                <Edit className="h-3.5 w-3.5" />
                Editar
              </Link>
            </Button>

            <AssignLeadDialog
              leadId={lead.id}
              currentAssignedId={lead.assigned_to}
              sellers={sellers}
              trigger={
                <Button variant="outline" size="sm" className="gap-1.5 w-full">
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  Transferir
                </Button>
              }
            />

            {lead.status !== 'perdido' && lead.status !== 'convertido' && (
              <LoseLeadDialog
                leadId={lead.id}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 w-full text-destructive hover:text-destructive"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Perdido
                  </Button>
                }
              />
            )}
          </div>

          <Separator />

          {/* Recent timeline */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Atividades recentes
            </p>
            {loadingActivities ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="flex gap-2">
                    <div className="h-7 w-7 rounded-full bg-muted animate-pulse" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-3/4 rounded bg-muted animate-pulse" />
                      <div className="h-2 w-1/2 rounded bg-muted animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <LeadTimeline activities={activities} />
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
