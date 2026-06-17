'use client'

import Link from 'next/link'
import { AlertTriangle, Car, ChevronRight, Clock, MapPin } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { VisitCard } from './visit-card'
import { ConfirmVisitDialog } from './confirm-visit-dialog'
import { RecordVisitDialog } from './record-visit-dialog'
import { RescheduleVisitDialog } from './reschedule-visit-dialog'
import { CancelVisitDialog } from './cancel-visit-dialog'
import { getInitials, isVisitToday } from '@/lib/utils'
import type { VisitWithRelations } from '@/types/visits'

interface VisitTableProps {
  visits: VisitWithRelations[]
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  agendada: {
    label: 'Agendada',
    color: 'var(--lux-amber)',
    bg: 'rgba(255,138,0,.14)',
    border: 'var(--lux-amber-line)',
  },
  confirmada: {
    label: 'Confirmada',
    color: 'var(--lux-green)',
    bg: 'rgba(39,199,95,.14)',
    border: 'var(--lux-green-line)',
  },
  realizada: {
    label: 'Realizada',
    color: 'var(--lux-t-500)',
    bg: 'rgba(255,255,255,.06)',
    border: 'var(--lux-border)',
  },
  nao_compareceu: {
    label: 'Não Compareceu',
    color: 'var(--lux-red)',
    bg: 'rgba(255,46,46,.14)',
    border: 'var(--lux-red-line)',
  },
  cancelada: {
    label: 'Cancelada',
    color: 'var(--lux-t-400)',
    bg: 'rgba(255,255,255,.04)',
    border: 'var(--lux-border)',
  },
  reagendada: {
    label: 'Reagendada',
    color: 'var(--lux-t-500)',
    bg: 'rgba(255,255,255,.05)',
    border: 'var(--lux-border)',
  },
}

function getVisitTime(scheduledAt: string): string {
  const d = new Date(scheduledAt)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function getVisitDateLabel(scheduledAt: string): string {
  const d = new Date(scheduledAt)
  const now = new Date()
  const todayStr = now.toDateString()
  const tomorrowStr = new Date(now.getTime() + 86400000).toDateString()

  if (d.toDateString() === todayStr) return 'Hoje'
  if (d.toDateString() === tomorrowStr) return 'Amanhã'

  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export function VisitTable({ visits }: VisitTableProps) {
  return (
    <>
      {/* Desktop — instant-read cards */}
      <div className="hidden flex-col gap-2 md:flex">
        {visits.map((visit) => {
          const today = isVisitToday(visit.scheduled_at)
          const statusCfg = STATUS_CONFIG[visit.status] ?? STATUS_CONFIG.agendada
          const isActive =
            visit.status !== 'realizada' &&
            visit.status !== 'cancelada' &&
            visit.status !== 'reagendada' &&
            visit.status !== 'nao_compareceu'
          const isDone = !isActive
          const needsConfirm = visit.status === 'agendada' && today
          const isNoShow = visit.status === 'nao_compareceu'

          return (
            <div
              key={visit.id}
              className="rounded-xl border transition-all"
              style={{
                background: needsConfirm
                  ? 'linear-gradient(180deg, rgba(255,138,0,.10), rgba(255,138,0,.03)), var(--lux-card)'
                  : isNoShow
                  ? 'linear-gradient(180deg, rgba(255,46,46,.10), rgba(255,46,46,.03)), var(--lux-card)'
                  : today && isActive
                  ? 'linear-gradient(180deg, rgba(212,175,55,.08), rgba(212,175,55,.02)), var(--lux-card)'
                  : 'var(--lux-card)',
                borderColor: needsConfirm
                  ? 'var(--lux-amber-line)'
                  : isNoShow
                  ? 'var(--lux-red-line)'
                  : today && isActive
                  ? 'var(--lux-gold-line)'
                  : 'var(--lux-border)',
                borderLeft: `4px solid ${
                  needsConfirm
                    ? 'var(--lux-amber)'
                    : isNoShow
                    ? 'var(--lux-red)'
                    : today && isActive
                    ? 'var(--lux-gold-soft)'
                    : visit.status === 'confirmada'
                    ? 'var(--lux-green)'
                    : visit.status === 'realizada'
                    ? 'var(--lux-t-400)'
                    : 'var(--lux-border)'
                }`,
                boxShadow: needsConfirm
                  ? '0 0 16px rgba(255,138,0,.14)'
                  : isNoShow
                  ? '0 0 16px rgba(255,46,46,.16)'
                  : 'var(--lux-shadow-sm)',
                opacity: isDone && !isNoShow ? 0.65 : 1,
              }}
            >
              <div className="flex items-center gap-4 px-5 py-4">
                {/* Time block — always visible at a glance */}
                <Link href={`/visits/${visit.id}`} className="flex-shrink-0 text-center">
                  <div
                    className="font-black leading-none"
                    style={{
                      fontSize: 28,
                      fontFamily: 'Archivo, sans-serif',
                      color: needsConfirm
                        ? 'var(--lux-amber)'
                        : isNoShow
                        ? 'var(--lux-red)'
                        : today && isActive
                        ? 'var(--lux-gold-soft)'
                        : 'var(--lux-t-700)',
                      letterSpacing: '-.01em',
                    }}
                  >
                    {getVisitTime(visit.scheduled_at)}
                  </div>
                  <div
                    className="mt-0.5 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      color: today && isActive ? 'var(--lux-gold-soft)' : 'var(--lux-t-400)',
                    }}
                  >
                    {getVisitDateLabel(visit.scheduled_at)}
                  </div>
                </Link>

                {/* Divider */}
                <div className="h-12 w-px flex-shrink-0" style={{ background: 'var(--lux-border)' }} />

                {/* Client + vehicle info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {visit.lead ? (
                      <Link
                        href={`/leads/${visit.lead.id}`}
                        className="font-bold hover:underline"
                        style={{ color: 'var(--lux-t-900)', fontSize: 15 }}
                      >
                        {visit.lead.name}
                      </Link>
                    ) : (
                      <span className="font-semibold" style={{ color: 'var(--lux-t-500)' }}>
                        Cliente não identificado
                      </span>
                    )}

                    {/* Status badge */}
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        background: statusCfg.bg,
                        color: statusCfg.color,
                        border: `1px solid ${statusCfg.border}`,
                      }}
                    >
                      {needsConfirm && (
                        <AlertTriangle
                          className="mr-1 inline h-3 w-3"
                          style={{ verticalAlign: -1 }}
                        />
                      )}
                      {statusCfg.label}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    {visit.lead?.phone && (
                      <span className="text-xs" style={{ color: 'var(--lux-t-500)' }}>
                        {visit.lead.phone}
                      </span>
                    )}
                    {visit.lead && (
                      <span
                        className="flex items-center gap-1 text-xs font-medium"
                        style={{ color: 'var(--lux-t-500)' }}
                      >
                        <Car className="h-3 w-3" />
                        Visita agendada
                      </span>
                    )}
                    {visit.location && (
                      <span
                        className="flex items-center gap-1 text-xs"
                        style={{ color: 'var(--lux-t-400)' }}
                      >
                        <MapPin className="h-3 w-3" />
                        {visit.location}
                      </span>
                    )}
                    <span
                      className="flex items-center gap-1 text-xs"
                      style={{ color: 'var(--lux-t-400)' }}
                    >
                      <Clock className="h-3 w-3" />
                      {visit.duration_minutes} min
                    </span>
                  </div>
                </div>

                {/* Seller */}
                {visit.seller && (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={visit.seller.avatar_url ?? undefined} />
                      <AvatarFallback
                        className="text-[10px] font-bold"
                        style={{
                          background: 'rgba(255,255,255,.08)',
                          color: 'var(--lux-t-500)',
                          border: '1px solid var(--lux-border)',
                        }}
                      >
                        {getInitials(visit.seller.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs" style={{ color: 'var(--lux-t-500)' }}>
                      {visit.seller.full_name.split(' ')[0]}
                    </span>
                  </div>
                )}

                {/* Action buttons — big and obvious */}
                {isActive ? (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    {visit.status === 'agendada' && (
                      <ConfirmVisitDialog
                        visitId={visit.id}
                        trigger={
                          <button
                            className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-90"
                            style={{
                              background: needsConfirm
                                ? 'linear-gradient(180deg, var(--lux-amber), #c96b00)'
                                : 'rgba(212,175,55,.16)',
                              color: needsConfirm ? '#fff' : 'var(--lux-gold-soft)',
                              border: `1px solid ${needsConfirm ? 'var(--lux-amber-line)' : 'var(--lux-gold-line)'}`,
                            }}
                          >
                            {needsConfirm ? 'Confirmar agora' : 'Confirmar'}
                          </button>
                        }
                      />
                    )}

                    {(visit.status === 'agendada' || visit.status === 'confirmada') && (
                      <RecordVisitDialog
                        visitId={visit.id}
                        trigger={
                          <button
                            className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-90"
                            style={{
                              background: 'linear-gradient(180deg, var(--lux-green), #15924B)',
                              color: '#fff',
                              border: '1px solid var(--lux-green-line)',
                            }}
                          >
                            Registrar resultado
                          </button>
                        }
                      />
                    )}

                    {(visit.status === 'agendada' || visit.status === 'confirmada') && (
                      <RescheduleVisitDialog
                        visitId={visit.id}
                        currentScheduledAt={visit.scheduled_at}
                        trigger={
                          <button
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
                            style={{
                              background: 'rgba(255,255,255,.06)',
                              color: 'var(--lux-t-500)',
                              border: '1px solid var(--lux-border)',
                            }}
                          >
                            Reagendar
                          </button>
                        }
                      />
                    )}

                    <CancelVisitDialog
                      visitId={visit.id}
                      trigger={
                        <button
                          className="rounded-lg px-2 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
                          style={{
                            background: 'rgba(255,255,255,.04)',
                            color: 'var(--lux-t-400)',
                            border: '1px solid var(--lux-border)',
                          }}
                        >
                          Cancelar
                        </button>
                      }
                    />
                  </div>
                ) : isNoShow ? (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <RescheduleVisitDialog
                      visitId={visit.id}
                      currentScheduledAt={visit.scheduled_at}
                      trigger={
                        <button
                          className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-90"
                          style={{
                            background: 'linear-gradient(180deg, var(--lux-red), #c01010)',
                            color: '#fff',
                            border: '1px solid var(--lux-red-line)',
                          }}
                        >
                          Reagendar agora
                        </button>
                      }
                    />
                  </div>
                ) : (
                  <Link href={`/visits/${visit.id}`} className="flex-shrink-0">
                    <ChevronRight className="h-4 w-4" style={{ color: 'var(--lux-t-400)' }} />
                  </Link>
                )}
              </div>

              {/* No-show hint */}
              {isNoShow && (
                <div
                  className="border-t px-5 py-2 text-xs font-semibold"
                  style={{
                    borderColor: 'var(--lux-red-line)',
                    color: 'var(--lux-red)',
                  }}
                >
                  Cliente não compareceu — reagende imediatamente para não perder a venda.
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile */}
      <div className="flex flex-col gap-2 md:hidden">
        {visits.map((visit) => (
          <div
            key={visit.id}
            className="rounded-xl border p-4"
            style={{
              background: 'var(--lux-card)',
              borderColor: visit.status === 'agendada' && isVisitToday(visit.scheduled_at)
                ? 'var(--lux-amber-line)'
                : 'var(--lux-border)',
            }}
          >
            <VisitCard visit={visit} />
          </div>
        ))}
      </div>
    </>
  )
}
