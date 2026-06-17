import { BarChart3 } from 'lucide-react'

interface ReportEmptyStateProps {
  title?: string
  description?: string
}

export function ReportEmptyState({
  title = 'Sem dados para o período',
  description = 'Ajuste o intervalo de datas ou os filtros para ver os relatórios.',
}: ReportEmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center"
      style={{ borderColor: 'var(--lux-border)' }}
    >
      <div
        className="flex size-14 items-center justify-center rounded-full"
        style={{ background: 'rgba(255,255,255,.06)' }}
      >
        <BarChart3 className="size-7" style={{ color: 'var(--lux-t-400)' }} />
      </div>
      <div>
        <p className="font-semibold" style={{ color: 'var(--lux-t-700)' }}>{title}</p>
        <p className="mt-1 text-sm" style={{ color: 'var(--lux-t-400)' }}>{description}</p>
      </div>
    </div>
  )
}
