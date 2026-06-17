'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { VisitStatusBadge } from './visit-status-badge'
import { formatDateTime } from '@/lib/utils'
import type { VisitWithRelations } from '@/types/visits'

const WEEK_DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

interface CalendarCell {
  date: Date | null
  visits: VisitWithRelations[]
}

function buildGrid(year: number, month: number, visits: VisitWithRelations[]): CalendarCell[] {
  const firstDay = new Date(year, month - 1, 1)
  const daysInMonth = new Date(year, month, 0).getDate()

  // Convert Sunday=0 to Monday=0 (Monday-first calendar)
  let startDow = firstDay.getDay()
  startDow = (startDow + 6) % 7

  const cells: CalendarCell[] = []

  // Padding cells
  for (let i = 0; i < startDow; i++) {
    cells.push({ date: null, visits: [] })
  }

  // Day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const dayVisits = visits.filter((v) => {
      const vd = new Date(v.scheduled_at)
      return vd.getFullYear() === year && vd.getMonth() === month - 1 && vd.getDate() === d
    })
    cells.push({ date: new Date(year, month - 1, d), visits: dayVisits })
  }

  return cells
}

interface VisitCalendarProps {
  visits: VisitWithRelations[]
  year: number
  month: number
}

export function VisitCalendar({ visits, year, month }: VisitCalendarProps) {
  const router = useRouter()
  const cells = buildGrid(year, month, visits)

  const today = new Date()
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month

  function navigate(dir: -1 | 1) {
    let newMonth = month + dir
    let newYear = year
    if (newMonth < 1) {
      newMonth = 12
      newYear -= 1
    } else if (newMonth > 12) {
      newMonth = 1
      newYear += 1
    }
    const pad = String(newMonth).padStart(2, '0')
    router.push(`/visits/calendar?m=${newYear}-${pad}`, { scroll: false })
  }

  return (
    <div className="space-y-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-base font-semibold">
          {MONTH_NAMES[month - 1]} {year}
        </h2>
        <Button variant="outline" size="icon" onClick={() => navigate(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-px">
        {WEEK_DAYS.map((d) => (
          <div
            key={d}
            className="py-2 text-center text-xs font-medium text-muted-foreground"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px rounded-lg border bg-muted/30 overflow-hidden">
        {cells.map((cell, idx) => {
          const isToday =
            isCurrentMonth &&
            cell.date !== null &&
            cell.date.getDate() === today.getDate() &&
            cell.date.getMonth() === today.getMonth()

          return (
            <div
              key={idx}
              className={`min-h-[90px] bg-card p-1.5 ${!cell.date ? 'opacity-0 pointer-events-none' : ''}`}
            >
              {cell.date && (
                <>
                  <p
                    className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                      isToday
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {cell.date.getDate()}
                  </p>

                  <div className="space-y-0.5">
                    {cell.visits.slice(0, 3).map((v) => (
                      <Link
                        key={v.id}
                        href={`/visits/${v.id}`}
                        className="block truncate rounded px-1 py-0.5 text-xs hover:bg-accent"
                        title={`${formatDateTime(v.scheduled_at)} — ${v.lead?.name ?? '—'}`}
                      >
                        <span className="mr-1 font-medium">
                          {new Date(v.scheduled_at).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="text-muted-foreground">{v.lead?.name ?? '—'}</span>
                      </Link>
                    ))}
                    {cell.visits.length > 3 && (
                      <p className="px-1 text-xs text-muted-foreground">
                        +{cell.visits.length - 3} mais
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>Total: {visits.length} visita{visits.length !== 1 ? 's' : ''} no mês</span>
      </div>

      {/* List for the month */}
      {visits.length > 0 && (
        <div className="rounded-lg border bg-card">
          <div className="border-b px-4 py-3">
            <p className="text-sm font-medium">Todas as visitas do mês</p>
          </div>
          <div className="divide-y">
            {visits.map((v) => (
              <Link
                key={v.id}
                href={`/visits/${v.id}`}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/30"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{v.lead?.name ?? '—'}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(v.scheduled_at)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {v.seller && (
                    <span className="hidden text-xs text-muted-foreground sm:block">
                      {v.seller.full_name}
                    </span>
                  )}
                  <VisitStatusBadge status={v.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
