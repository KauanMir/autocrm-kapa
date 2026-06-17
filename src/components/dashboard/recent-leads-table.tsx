import Link from 'next/link'
import { Users } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { relativeTime, cn } from '@/lib/utils'
import type { RecentLeadItem } from '@/types/dashboard'

interface RecentLeadsTableProps {
  leads: RecentLeadItem[]
}

const STATUS_STYLE: Record<string, string> = {
  novo:           'bg-[var(--lux-gold-bg)] text-[var(--lux-gold-soft)]',
  qualificado:    'bg-[var(--lux-amber-bg)] text-[var(--lux-amber)]',
  em_negociacao:  'bg-[var(--lux-amber-bg)] text-[var(--lux-amber)]',
  convertido:     'bg-[var(--lux-green-bg)] text-[var(--lux-success)]',
  perdido:        'bg-[var(--lux-red-bg)] text-[var(--lux-red)]',
}

const STATUS_LABEL: Record<string, string> = {
  novo:           'Novo',
  qualificado:    'Qualificado',
  em_negociacao:  'Em Negociação',
  convertido:     'Convertido',
  perdido:        'Perdido',
}

export function RecentLeadsTable({ leads }: RecentLeadsTableProps) {
  return (
    <Card className="lux-surface border-[var(--lux-line)]">
      <CardHeader className="flex flex-row items-center gap-2 pb-3">
        <Users className="h-4 w-4 text-[var(--lux-t-500)]" />
        <CardTitle className="text-sm font-medium text-[var(--lux-txt-hi)]">Meus Leads Recentes</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {leads.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-[var(--lux-t-500)]">Nenhum lead atribuído a você ainda.</p>
            <Link href="/leads/new" className="mt-2 inline-block text-xs font-medium text-[var(--lux-gold)] hover:underline">
              Cadastrar primeiro lead →
            </Link>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--lux-line)]">
              {leads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/leads/${lead.id}`}
                  className="flex items-start gap-3 px-6 py-3 hover:bg-[var(--lux-surface-2)] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--lux-txt-hi)]">{lead.name}</p>
                    {lead.interestVehicle && (
                      <p className="truncate text-xs text-[var(--lux-t-500)]">{lead.interestVehicle}</p>
                    )}
                    <p className="text-xs text-[var(--lux-t-400)]">{relativeTime(lead.updatedAt)}</p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                      STATUS_STYLE[lead.status] ?? 'bg-[var(--lux-surface-3)] text-[var(--lux-t-500)]'
                    )}
                  >
                    {STATUS_LABEL[lead.status] ?? lead.status}
                  </span>
                </Link>
              ))}
            </div>
            <div className="border-t border-[var(--lux-line)] px-6 py-3">
              <Link href="/leads" className="text-xs font-medium text-[var(--lux-gold)] hover:underline">
                Ver todos os meus leads →
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
