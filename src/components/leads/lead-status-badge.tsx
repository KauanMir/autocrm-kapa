import type { LeadStatus } from '@/types'

interface StatusCfg {
  label: string
  bg: string
  color: string
  border: string
}

const STATUS_CONFIG: Record<LeadStatus, StatusCfg> = {
  novo: {
    label: 'Novo',
    bg: 'rgba(59,130,246,0.12)',
    color: '#60a5fa',
    border: 'rgba(59,130,246,0.30)',
  },
  qualificado: {
    label: 'Qualificado',
    bg: 'rgba(212,175,55,0.12)',
    color: '#D4AF37',
    border: 'rgba(212,175,55,0.35)',
  },
  em_negociacao: {
    label: 'Em Negociação',
    bg: 'rgba(139,92,246,0.12)',
    color: '#a78bfa',
    border: 'rgba(139,92,246,0.30)',
  },
  convertido: {
    label: 'Convertido',
    bg: 'rgba(29,185,84,0.13)',
    color: '#1DB954',
    border: 'rgba(39,199,95,0.36)',
  },
  perdido: {
    label: 'Perdido',
    bg: 'rgba(255,255,255,0.04)',
    color: '#7C7C7C',
    border: 'rgba(255,255,255,0.08)',
  },
}

interface LeadStatusBadgeProps {
  status: LeadStatus
}

export function LeadStatusBadge({ status }: LeadStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.novo
  return (
    <span
      style={{ backgroundColor: cfg.bg, color: cfg.color, borderColor: cfg.border }}
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
    >
      {cfg.label}
    </span>
  )
}

export { STATUS_CONFIG }
