import { Users, Phone, Globe, Monitor, HelpCircle } from 'lucide-react'
import type { LeadOrigin } from '@/types/leads'

const ORIGIN_LABELS: Record<LeadOrigin, string> = {
  visita_fisica: 'Visita Física',
  telefone: 'Telefone',
  indicacao: 'Indicação',
  portal: 'Portal',
  site: 'Site',
  outro: 'Outro',
}

const ORIGIN_ICONS: Record<LeadOrigin, React.ElementType> = {
  visita_fisica: Users,
  telefone: Phone,
  indicacao: Users,
  portal: Globe,
  site: Monitor,
  outro: HelpCircle,
}

interface LeadOriginBadgeProps {
  origin: LeadOrigin | null
}

export function LeadOriginBadge({ origin }: LeadOriginBadgeProps) {
  if (!origin) return null
  const label = ORIGIN_LABELS[origin] ?? origin
  const Icon = ORIGIN_ICONS[origin] ?? HelpCircle
  return (
    <span
      style={{
        backgroundColor: 'rgba(255,255,255,0.04)',
        color: 'var(--lux-t-500)',
        borderColor: 'var(--lux-border)',
      }}
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs whitespace-nowrap"
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  )
}

export { ORIGIN_LABELS }
