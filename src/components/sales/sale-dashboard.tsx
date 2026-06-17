'use client'

import { Clock, PackageCheck, Trophy, XCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { SaleMetrics } from '@/types/sales'

interface SaleDashboardProps {
  metrics: SaleMetrics
}

export function SaleDashboard({ metrics }: SaleDashboardProps) {
  const hasPending = metrics.pendingDelivery > 0

  return (
    <div className="space-y-3">
      {/* Pending delivery — client is waiting */}
      {hasPending && (
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            background: 'linear-gradient(90deg, rgba(255,138,0,.12), rgba(255,138,0,.04))',
            borderColor: 'var(--lux-amber-line)',
          }}
        >
          <Clock className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-amber)' }} />
          <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
            <span style={{ color: 'var(--lux-amber)' }}>
              {metrics.pendingDelivery} cliente{metrics.pendingDelivery !== 1 ? 's' : ''} aguardando entrega.
            </span>{' '}
            Confirme a entrega assim que o veículo for retirado.
          </p>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Pendente Entrega */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: hasPending
              ? 'linear-gradient(180deg, rgba(255,138,0,.10), rgba(255,138,0,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: hasPending ? 'var(--lux-amber-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Ag. Entrega
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: hasPending ? 'var(--lux-amber)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.pendingDelivery}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: hasPending ? 'rgba(255,138,0,.14)' : 'rgba(255,255,255,.06)' }}>
              <Clock className="h-5 w-5" style={{ color: hasPending ? 'var(--lux-amber)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Entregues */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: metrics.delivered > 0
              ? 'linear-gradient(180deg, rgba(39,199,95,.10), rgba(39,199,95,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: metrics.delivered > 0 ? 'var(--lux-green-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Entregues
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: metrics.delivered > 0 ? 'var(--lux-green)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.delivered}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: metrics.delivered > 0 ? 'rgba(39,199,95,.14)' : 'rgba(255,255,255,.06)' }}>
              <PackageCheck className="h-5 w-5" style={{ color: metrics.delivered > 0 ? 'var(--lux-green)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Canceladas */}
        <div
          className="rounded-xl border p-4"
          style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}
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

        {/* Receita total — gold highlight */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: metrics.totalRevenue > 0
              ? 'linear-gradient(180deg, rgba(212,175,55,.10), rgba(212,175,55,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: metrics.totalRevenue > 0 ? 'var(--lux-gold-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Receita Total
              </p>
              <p
                className="mt-1 truncate text-xl font-black"
                style={{ color: metrics.totalRevenue > 0 ? 'var(--lux-gold-soft)' : 'var(--lux-t-900)', lineHeight: 1.2 }}
              >
                {formatCurrency(metrics.totalRevenue)}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: metrics.totalRevenue > 0 ? 'rgba(212,175,55,.14)' : 'rgba(255,255,255,.06)' }}>
              <Trophy className="h-5 w-5" style={{ color: metrics.totalRevenue > 0 ? 'var(--lux-gold-soft)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
