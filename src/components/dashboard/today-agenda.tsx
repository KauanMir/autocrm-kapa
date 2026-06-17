import Link from 'next/link'
import { CalendarDays, CheckSquare, ArrowRight, Clock } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { AgendaItem } from '@/types/dashboard'

interface TodayAgendaProps {
  items: AgendaItem[]
  userName: string
}

const VISIT_STATUS_COLOR: Record<string, string> = {
  agendada:   'bg-[var(--lux-gold-bg)] text-[var(--lux-gold-soft)]',
  confirmada: 'bg-[var(--lux-green-bg)] text-[var(--lux-success)]',
  realizada:  'bg-[rgba(255,255,255,.06)] text-[var(--lux-t-500)]',
}

const TASK_STATUS_COLOR: Record<string, string> = {
  pendente:     'bg-[var(--lux-amber-bg)] text-[var(--lux-amber)]',
  em_andamento: 'bg-[var(--lux-gold-bg)] text-[var(--lux-gold-soft)]',
  atrasada:     'bg-[var(--lux-red-bg)] text-[var(--lux-red)]',
}

export function TodayAgenda({ items, userName }: TodayAgendaProps) {
  return (
    <Card className="lux-surface border-[var(--lux-line)]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-[var(--lux-txt-hi)]">Agenda do Dia</CardTitle>
        {items.length > 0 && (
          <p className="text-xs text-[var(--lux-t-500)]">
            {items.length} {items.length === 1 ? 'item' : 'itens'} para hoje
          </p>
        )}
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <span className="text-2xl">🎉</span>
            <p className="text-sm font-medium text-[var(--lux-txt-hi)]">Você está em dia, {userName.split(' ')[0]}!</p>
            <p className="text-xs text-[var(--lux-t-500)]">Nenhuma tarefa ou visita agendada para hoje.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--lux-line)]">
            {items.map((item) => {
              const statusColor =
                item.type === 'visit'
                  ? (VISIT_STATUS_COLOR[item.status] ?? 'bg-[var(--lux-surface-3)] text-[var(--lux-t-500)]')
                  : (TASK_STATUS_COLOR[item.status] ?? 'bg-[var(--lux-surface-3)] text-[var(--lux-t-500)]')

              return (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.href}
                  className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-[var(--lux-surface-2)] group"
                >
                  {/* Time */}
                  <div className="flex w-12 shrink-0 items-center gap-1 text-xs text-[var(--lux-t-500)]">
                    <Clock className="h-3 w-3" />
                    <span>{item.time ?? '—'}</span>
                  </div>

                  {/* Type icon */}
                  {item.type === 'visit' ? (
                    <CalendarDays className="h-4 w-4 shrink-0 text-[var(--lux-gold-soft)]" />
                  ) : (
                    <CheckSquare className={cn('h-4 w-4 shrink-0', item.status === 'atrasada' ? 'text-[var(--lux-red)]' : 'text-[var(--lux-amber)]')} />
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--lux-txt-hi)]">{item.title}</p>
                    {item.leadName && item.type === 'task' && (
                      <p className="truncate text-xs text-[var(--lux-t-500)]">{item.leadName}</p>
                    )}
                  </div>

                  {/* Status + arrow */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', statusColor)}>
                      {item.statusLabel}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--lux-t-500)] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
        <div className="border-t border-[var(--lux-line)] px-6 py-3">
          <Link href="/tasks" className="text-xs font-medium text-[var(--lux-gold)] hover:underline">
            Ver todas as tarefas →
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
