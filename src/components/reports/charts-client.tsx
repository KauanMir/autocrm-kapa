'use client'

// ---------------------------------------------------------------------------
// ChartsClient — SSR-safe dynamic loader for report chart components.
//
// recharts ResponsiveContainer produces different markup in SSR vs Client,
// causing React 19 hydration errors. We use next/dynamic with ssr:false
// to ensure chart code only runs in the browser — same pattern as
// funnel-chart-client.tsx in the dashboard.
// ---------------------------------------------------------------------------

import dynamic from 'next/dynamic'

import type { ChartDataPoint } from '@/types/reports'

// Skeleton while recharts bundle loads
function ChartSkeleton({ height = 220 }: { height?: number }) {
  return (
    <div
      className="w-full animate-pulse rounded-lg bg-muted"
      style={{ height }}
    />
  )
}

// ---- Line Chart ----
const LineChartCard = dynamic(
  () => import('./line-chart').then((m) => m.LineChartCard),
  { ssr: false, loading: () => <ChartSkeleton /> }
)

export interface LineChartClientProps {
  title: string
  data: ChartDataPoint[]
  color?: string
  valueSuffix?: string
}

export function LineChartClient(props: LineChartClientProps) {
  return <LineChartCard {...props} />
}

// ---- Bar Chart ----
const BarChartCard = dynamic(
  () => import('./bar-chart').then((m) => m.BarChartCard),
  { ssr: false, loading: () => <ChartSkeleton /> }
)

export interface BarChartClientProps {
  title: string
  data: ChartDataPoint[]
  layout?: 'vertical' | 'horizontal'
  valueSuffix?: string
}

export function BarChartClient(props: BarChartClientProps) {
  return <BarChartCard {...props} />
}
