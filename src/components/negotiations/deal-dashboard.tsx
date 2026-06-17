'use client'

import { CheckCircle, Clock, Handshake, Shield, XCircle } from 'lucide-react'
import type { NegotiationMetrics } from '@/types/negotiations'

interface DealDashboardProps {
  metrics: NegotiationMetrics
}

export function DealDashboard({ metrics }: DealDashboardProps) {
  const hasPendingApproval = metrics.pendingApproval > 0
  const hasApproved = metrics.approved > 0

  return (
    <div className="space-y-3">
      {/* Pending approval — someone is waiting */}
      {hasPendingApproval && (
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            background: 'linear-gradient(90deg, rgba(255,138,0,.12), rgba(255,138,0,.04))',
            borderColor: 'var(--lux-amber-line)',
          }}
        >
          <Shield className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-amber)' }} />
          <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
            <span style={{ color: 'var(--lux-amber)' }}>
              {metrics.pendingApproval} proposta{metrics.pendingApproval !== 1 ? 's' : ''} aguardando aprovação.
            </span>{' '}
            Gestor precisa aprovar para o vendedor fechar.
          </p>
        </div>
      )}

      {/* Approved — hot to close */}
      {hasApproved && (
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            background: 'linear-gradient(90deg, rgba(212,175,55,.10), rgba(212,175,55,.03))',
            borderColor: 'var(--lux-gold-line)',
          }}
        >
          <CheckCircle className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-gold-soft)' }} />
          <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
            <span style={{ color: 'var(--lux-gold-soft)' }}>
              {metrics.approved} negociação{metrics.approved !== 1 ? 'ões' : ''} aprovada{metrics.approved !== 1 ? 's' : ''} — pronta{metrics.approved !== 1 ? 's' : ''} para fechar.
            </span>{' '}
            Acione o cliente agora.
          </p>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {/* Abertas */}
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
                Abertas
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-t-900)', lineHeight: 1 }}>
                {metrics.open}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'rgba(255,255,255,.06)' }}>
              <Handshake className="h-5 w-5" style={{ color: 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Ag. Aprovação */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: hasPendingApproval
              ? 'linear-gradient(180deg, rgba(255,138,0,.10), rgba(255,138,0,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: hasPendingApproval ? 'var(--lux-amber-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Ag. Aprovação
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: hasPendingApproval ? 'var(--lux-amber)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.pendingApproval}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: hasPendingApproval ? 'rgba(255,138,0,.14)' : 'rgba(255,255,255,.06)' }}>
              <Clock className="h-5 w-5" style={{ color: hasPendingApproval ? 'var(--lux-amber)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Aprovadas */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: hasApproved
              ? 'linear-gradient(180deg, rgba(212,175,55,.09), rgba(212,175,55,.02)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: hasApproved ? 'var(--lux-gold-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Aprovadas
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: hasApproved ? 'var(--lux-gold-soft)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.approved}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: hasApproved ? 'rgba(212,175,55,.14)' : 'rgba(255,255,255,.06)' }}>
              <CheckCircle className="h-5 w-5" style={{ color: hasApproved ? 'var(--lux-gold-soft)' : 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Fechadas */}
        <div
          className="rounded-xl border p-4"
          style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Fechadas
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-green)', lineHeight: 1 }}>
                {metrics.closed}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'rgba(39,199,95,.12)' }}>
              <CheckCircle className="h-5 w-5" style={{ color: 'var(--lux-green)' }} />
            </div>
          </div>
        </div>

        {/* Perdidas */}
        <div
          className="rounded-xl border p-4"
          style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Perdidas
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-t-400)', lineHeight: 1 }}>
                {metrics.lost}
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
