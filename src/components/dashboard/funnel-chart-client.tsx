'use client'

// ---------------------------------------------------------------------------
// FunnelChartClient — Client Component wrapper para FunnelChart.
//
// Por que este wrapper existe:
//   recharts ResponsiveContainer renderiza HTML diferente em SSR vs Client
//   (SSR: 2 divs vazios | Client: SVG completo).  React 19 trata esse
//   mismatch severo como erro e aciona o error boundary.
//
//   A solução correta é `next/dynamic` com `ssr: false`, que só funciona
//   dentro de Client Components.  Como dashboard/page.tsx é Server Component
//   (não pode usar ssr:false diretamente), este wrapper carrega FunnelChart
//   exclusivamente no cliente — sem SSR, sem mismatch, sem erro.
// ---------------------------------------------------------------------------

import dynamic from 'next/dynamic'

import type { FunnelStageData } from '@/types/dashboard'

// Skeleton exibido enquanto o bundle do recharts carrega no cliente
function FunnelSkeleton() {
  return (
    <div className="rounded-xl border border-[var(--lux-line)] lux-surface">
      <div className="p-6 pb-2">
        <div className="h-4 w-32 animate-pulse rounded bg-[var(--lux-surface-3)]" />
      </div>
      <div className="space-y-3 px-6 pb-8 pt-2">
        {[0.85, 0.65, 0.45, 0.30, 0.15].map((w, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-3 w-24 animate-pulse rounded bg-[var(--lux-surface-3)] shrink-0" />
            <div
              className="h-6 animate-pulse rounded bg-[var(--lux-surface-3)]"
              style={{ width: `${w * 100}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// Carrega FunnelChart apenas no cliente — nunca é server-rendered
const FunnelChart = dynamic(
  () => import('./funnel-chart').then((m) => m.FunnelChart),
  {
    ssr: false,
    loading: () => <FunnelSkeleton />,
  }
)

interface FunnelChartClientProps {
  stages: FunnelStageData[]
}

export function FunnelChartClient({ stages }: FunnelChartClientProps) {
  return <FunnelChart stages={stages} />
}
