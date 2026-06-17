'use client'

import Link from 'next/link'
import { Target, TrendingUp } from 'lucide-react'

interface MyDisputeCardProps {
  myLeads:         number
  myVisits:        number
  myNegotiations:  number
  myPendingTasks:  number
}

export function MyDisputeCard({
  myLeads,
  myVisits,
  myNegotiations,
  myPendingTasks,
}: MyDisputeCardProps) {
  const hasPendingTasks = myPendingTasks > 0

  const stats = [
    { label: 'Leads Ativos',  value: myLeads,        color: 'var(--lux-gold)' },
    { label: 'Visitas',        value: myVisits,       color: 'var(--lux-ferrari-soft)' },
    { label: 'Negociações',    value: myNegotiations, color: 'var(--lux-amber)' },
    {
      label: 'Tarefas',
      value: myPendingTasks,
      color: hasPendingTasks ? 'var(--lux-urgent)' : 'var(--lux-success)',
    },
  ]

  return (
    <div style={{
      background:   'linear-gradient(135deg, rgba(212,175,55,.07) 0%, var(--lux-surface) 40%, var(--lux-ink-800) 100%)',
      border:       '1px solid var(--lux-gold-line)',
      borderRadius:  16,
      padding:       24,
      height:       '100%',
      display:      'flex',
      flexDirection:'column',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <Target style={{ width: 15, height: 15, color: 'var(--lux-gold)' }} />
        <span style={{
          fontSize:      11,
          fontWeight:     700,
          letterSpacing: '0.10em',
          textTransform: 'uppercase',
          color:         'var(--lux-t-400)',
          fontFamily:    'var(--font-archivo, Archivo, system-ui)',
        }}>
          Minha Disputa
        </span>
      </div>

      {/* Stats grid */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: '1fr 1fr',
        gap:                  10,
        marginBottom:         20,
        flex:                 1,
      }}>
        {stats.map((stat) => (
          <div key={stat.label} style={{
            background:   'rgba(0,0,0,.2)',
            border:       '1px solid var(--lux-line)',
            borderRadius:  10,
            padding:      '12px 14px',
          }}>
            <div style={{
              fontSize:           22,
              fontWeight:          800,
              color:               stat.color,
              fontFamily:         'var(--font-archivo, Archivo, system-ui)',
              fontVariantNumeric: 'tabular-nums',
              lineHeight:          1,
              marginBottom:        4,
            }}>
              {stat.value.toLocaleString('pt-BR')}
            </div>
            <div style={{
              fontSize:   11,
              color:     'var(--lux-t-500)',
              fontFamily:'var(--font-archivo, Archivo, system-ui)',
            }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <Link href="/reports/sellers" style={{
        display:        'flex',
        alignItems:     'center',
        gap:             6,
        textDecoration: 'none',
        color:         'var(--lux-gold)',
        fontSize:       12,
        fontWeight:      600,
        fontFamily:    'var(--font-archivo, Archivo, system-ui)',
      }}>
        <TrendingUp style={{ width: 14, height: 14 }} />
        Ver minha posição no ranking
      </Link>
    </div>
  )
}
