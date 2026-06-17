'use client'

import { AlertTriangle, Calendar, CheckCircle, Clock } from 'lucide-react'
import type { TaskMetrics } from '@/types/tasks'

interface TaskDashboardProps {
  metrics: TaskMetrics
}

export function TaskDashboard({ metrics }: TaskDashboardProps) {
  return (
    <div className="space-y-3">
      {/* Urgency guide banner — only when overdue tasks exist */}
      {metrics.overdue > 0 && (
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            background: 'linear-gradient(90deg, rgba(255,46,46,.14), rgba(255,46,46,.06))',
            borderColor: 'var(--lux-red-line)',
            animation: 'kapa-urgent-glow 2.4s ease-in-out infinite',
          }}
        >
          <AlertTriangle
            className="h-5 w-5 flex-shrink-0"
            style={{ color: 'var(--lux-red)' }}
          />
          <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
            Você tem{' '}
            <span style={{ color: 'var(--lux-red)' }}>{metrics.overdue} tarefa{metrics.overdue !== 1 ? 's' : ''} atrasada{metrics.overdue !== 1 ? 's' : ''}</span>
            {' '}— resolva primeiro as vermelhas, cada dia parado é uma venda mais distante.
          </p>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Atrasadas */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: metrics.overdue > 0
              ? 'linear-gradient(180deg, rgba(255,46,46,.12), rgba(255,46,46,.04)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: metrics.overdue > 0 ? 'var(--lux-red-line)' : 'var(--lux-border)',
            boxShadow: metrics.overdue > 0
              ? '0 0 16px rgba(255,46,46,.18)'
              : 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Atrasadas
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: metrics.overdue > 0 ? 'var(--lux-red)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.overdue}
              </p>
            </div>
            <div
              className="rounded-lg p-2"
              style={{
                background: metrics.overdue > 0 ? 'rgba(255,46,46,.16)' : 'rgba(255,255,255,.06)',
              }}
            >
              <AlertTriangle
                className="h-5 w-5"
                style={{ color: metrics.overdue > 0 ? 'var(--lux-red)' : 'var(--lux-t-500)' }}
              />
            </div>
          </div>
        </div>

        {/* Hoje */}
        <div
          className="rounded-xl border p-4"
          style={{
            background: metrics.today > 0
              ? 'linear-gradient(180deg, rgba(212,175,55,.10), rgba(212,175,55,.03)), var(--lux-card)'
              : 'var(--lux-card)',
            borderColor: metrics.today > 0 ? 'var(--lux-gold-line)' : 'var(--lux-border)',
            boxShadow: 'var(--lux-shadow-sm)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Vence hoje
              </p>
              <p
                className="mt-1 text-3xl font-black"
                style={{ color: metrics.today > 0 ? 'var(--lux-gold-soft)' : 'var(--lux-t-900)', lineHeight: 1 }}
              >
                {metrics.today}
              </p>
            </div>
            <div
              className="rounded-lg p-2"
              style={{
                background: metrics.today > 0 ? 'rgba(212,175,55,.14)' : 'rgba(255,255,255,.06)',
              }}
            >
              <Calendar
                className="h-5 w-5"
                style={{ color: metrics.today > 0 ? 'var(--lux-gold-soft)' : 'var(--lux-t-500)' }}
              />
            </div>
          </div>
        </div>

        {/* Pendentes */}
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
                Pendentes
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-t-900)', lineHeight: 1 }}>
                {metrics.pending}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'rgba(255,255,255,.06)' }}>
              <Clock className="h-5 w-5" style={{ color: 'var(--lux-t-500)' }} />
            </div>
          </div>
        </div>

        {/* Concluídas */}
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
                Concluídas
              </p>
              <p className="mt-1 text-3xl font-black" style={{ color: 'var(--lux-green)', lineHeight: 1 }}>
                {metrics.completed}
              </p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'rgba(39,199,95,.12)' }}>
              <CheckCircle className="h-5 w-5" style={{ color: 'var(--lux-green)' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
