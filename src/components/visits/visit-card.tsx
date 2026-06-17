'use client'

import Link from 'next/link'
import { Clock, User, MapPin, CalendarDays } from 'lucide-react'

import { VisitStatusBadge } from './visit-status-badge'
import { ConfirmVisitDialog } from './confirm-visit-dialog'
import { RecordVisitDialog } from './record-visit-dialog'
import { RescheduleVisitDialog } from './reschedule-visit-dialog'
import { CancelVisitDialog } from './cancel-visit-dialog'
import { formatDateTime, isVisitToday, isVisitPast } from '@/lib/utils'
import type { VisitWithRelations } from '@/types/visits'

interface VisitCardProps {
  visit: VisitWithRelations
  showLead?: boolean
}

export function VisitCard({ visit, showLead = true }: VisitCardProps) {
  const today = isVisitToday(visit.scheduled_at)
  const past = isVisitPast(visit.scheduled_at)
  const isActive = visit.status !== 'realizada' && visit.status !== 'cancelada' && visit.status !== 'reagendada' && visit.status !== 'nao_compareceu'
  const canConfirm = visit.status === 'agendada'
  const canRecord = visit.status === 'agendada' || visit.status === 'confirmada'
  const canReschedule = visit.status === 'agendada' || visit.status === 'confirmada'
  const canCancel = isActive

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/visits/${visit.id}`} className="flex-1">
          <div className="flex items-center gap-2">
            <CalendarDays
              className={`h-4 w-4 shrink-0 ${today ? 'text-blue-600' : past && isActive ? 'text-red-500' : 'text-muted-foreground'}`}
            />
            <span
              className={`text-sm font-medium hover:underline ${today ? 'text-blue-600' : ''}`}
            >
              {formatDateTime(visit.scheduled_at)}
              {today && (
                <span className="ml-1.5 rounded-full bg-blue-100 px-1.5 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  Hoje
                </span>
              )}
            </span>
          </div>
        </Link>
        <VisitStatusBadge status={visit.status} />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {visit.duration_minutes} min
        </span>

        {visit.seller && (
          <span className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {visit.seller.full_name}
          </span>
        )}

        {visit.location && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {visit.location}
          </span>
        )}

        {showLead && visit.lead && (
          <Link
            href={`/leads/${visit.lead.id}`}
            className="font-medium hover:text-foreground hover:underline"
          >
            {visit.lead.name}
          </Link>
        )}
      </div>

      {visit.vehicles_to_show && visit.vehicles_to_show.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Veículos: {visit.vehicles_to_show.join(', ')}
        </p>
      )}

      {isActive && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {canConfirm && <ConfirmVisitDialog visitId={visit.id} />}
          {canRecord && <RecordVisitDialog visitId={visit.id} />}
          {canReschedule && (
            <RescheduleVisitDialog
              visitId={visit.id}
              currentScheduledAt={visit.scheduled_at}
            />
          )}
          {canCancel && <CancelVisitDialog visitId={visit.id} />}
        </div>
      )}
    </div>
  )
}
