import Link from 'next/link'
import { Inbox } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { relativeTime } from '@/lib/utils'
import type { UnassignedLeadItem } from '@/types/dashboard'

interface UnassignedLeadsPanelProps {
  leads: UnassignedLeadItem[]
}

const ORIGIN_LABEL: Record<string, string> = {
  visita_fisica: 'Visita física',
  telefone:      'Telefone',
  indicacao:     'Indicação',
  portal:        'Portal',
  site:          'Site',
  outro:         'Outro',
}

export function UnassignedLeadsPanel({ leads }: UnassignedLeadsPanelProps) {
  return (
    <Card className="lux-surface border-[var(--lux-line)]">
      <CardHeader className="flex flex-row items-center gap-2 pb-3">
        <Inbox className="h-4 w-4 text-[var(--lux-t-500)]" />
        <CardTitle className="text-sm font-medium text-[var(--lux-txt-hi)]">Leads Aguardando Atribuição</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {leads.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-[var(--lux-t-500)]">Fila vazia — todos os leads estão atribuídos.</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--lux-line)]">
              {leads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/leads/${lead.id}`}
                  className="flex items-start justify-between gap-3 px-6 py-3 hover:bg-[var(--lux-surface-2)] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--lux-txt-hi)]">{lead.name}</p>
                    <p className="text-xs text-[var(--lux-t-500)]">
                      {lead.origin ? ORIGIN_LABEL[lead.origin] ?? lead.origin : 'Origem desconhecida'} ·{' '}
                      {relativeTime(lead.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-[var(--lux-gold)] font-medium hover:underline">
                    Atribuir →
                  </span>
                </Link>
              ))}
            </div>
            <div className="border-t border-[var(--lux-line)] px-6 py-3">
              <Link
                href="/leads?assigned_to=unassigned"
                className="text-xs font-medium text-[var(--lux-gold)] hover:underline"
              >
                Ver fila completa →
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
