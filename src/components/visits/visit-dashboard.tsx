'use client'

import { AlertTriangle, Calendar, CheckCircle, Clock, UserX, XCircle } from 'lucide-react'
import type { VisitMetrics } from '@/types/visits'

interface VisitDashboardProps {
  metrics: VisitMetrics
}

export function VisitDashboard({ metrics }: VisitDashboardProps) {
  const unconfirmedToday = metrics.todayScheduled - metrics.confirmed

  return (
    <div className="space-y-3">
      {/* Guide banner — unconfirmed visits today */}
      {metrics.todayScheduled > 0 && unconfirmedToday > 0 && (
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            background: 'linear-gradient(90deg, rgba(255,138,0,.12), rgba(255,138,0,.05))',
            borderColor: 'var(--lux-amber-line)',
          }}
        >
          <AlertTriangle className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-amber)' }} />
          <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
            <span style={{ color: 'var(--lux-amber)' }}>
              {unconfirmedToday} visita{unconfirmedToday !== 1 ? 's' : ''} de hoje ainda não confirmada{unconfirmedToday !== 1 ? 's' : ''}.
            </span>{' '}
            Confirme agora — cliente confirmado raramente cancela.
          </p>
        </div>
      )}

      {/* No-show banner */}
      {metrics.noShow > 0 && (
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            background: 'linear-gradient(90deg, rgba(255,46,46,.10), rgba(255,46,46,.04))',
            borderColor: 'var(--lux-red-line)',
          }}
        >
          <UserX className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-red)' }} />
          <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
            <span style={{ color: 'var(--lux-red)' }}>
              {metrics.noShow} cliente{metrics.noShow !== 1 ? 's' : ''} não compareceu{metrics.noShow !== 1 ? 'ram' : ''}.
            </span>{' '}
            Reagende imediatamente — o interesse ainda pode estar lá.
          </p>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {/* Hoje */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: metrics.todayScheduled > 0
              ? 'linear-gradient(180deg, rgba(212,175,55,.10), rgba(212,175,55,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: metrics.todayScheduled > 0 ? 'var(--lux-gold-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Hoje
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: metrics.todayScheduled > 0 ? 'var(--lux-gold-soft)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.todayScheduled}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: metrics.todayScheduled > 0 ? 'rgba(212,175,55,.14)' : 'rgba(255,255,255,.06)' }}>
              <Calendar className="h-5 w-5" style={{ color: metrics.todayScheduled > 0 ? 'var(--lux-gold-soft)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Confirmadas */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: 'var(--lux-card)',
            borderColor: 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Confirmadas
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: metrics.confirmed > 0 ? 'var(--lux-green)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.confirmed}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: metrics.confirmed > 0 ? 'rgba(39,199,95,.12)' : 'rgba(255,255,255,.06)' }}>
              <CheckCircle className="h-5 w-5" style={{ color: metrics.confirmed > 0 ? 'var(--lux-green)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Realizadas */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: 'var(--lux-card)',
            borderColor: 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Realizadas
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-t-900)', lineHeight: 1 }}>
                {metrics.done}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'rgba(255,255,255,.06)' }}>
              <Clock className="h-5 w-5" style={{ color: 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* No Show */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: metrics.noShow > 0
              ? 'linear-gradient(180deg, rgba(255,46,46,.10), rgba(255,46,46,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: metrics.noShow > 0 ? 'var(--lux-red-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                No Show
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: metrics.noShow > 0 ? 'var(--lux-red)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.noShow}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: metrics.noShow > 0 ? 'rgba(255,46,46,.14)' : 'rgba(255,255,255,.06)' }}>
              <UserX className="h-5 w-5" style={{ color: metrics.noShow > 0 ? 'var(--lux-red)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Canceladas */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: 'var(--lux-card)',
            borderColor: 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Canceladas
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-t-400)', lineHeight: 1 }}>
                {metrics.cancelled}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'rgba(255,255,255,.06)' }}>
              <XCircle className="h-5 w-5" style={{ color: 'var(--lux-t-400)' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
