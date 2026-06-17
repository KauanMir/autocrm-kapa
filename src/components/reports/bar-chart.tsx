'use client'

import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
  LabelList,
  CartesianGrid,
} from 'recharts'

import type { ChartDataPoint } from '@/types/reports'

const DEFAULT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#10b981',
  '#06b6d4', '#3b82f6',
]

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ value: number; payload: { label: string } }>
  valueSuffix?: string
}

function CustomTooltip({ active, payload, valueSuffix = '' }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-lg border px-3 py-2 shadow-lg text-sm"
      style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)' }}
    >
      <p className="font-medium" style={{ color: 'var(--lux-t-900)' }}>{payload[0].payload.label}</p>
      <p style={{ color: 'var(--lux-t-500)' }}>
        {payload[0].value.toLocaleString('pt-BR')}{valueSuffix}
      </p>
    </div>
  )
}

interface BarChartCardProps {
  title: string
  data: ChartDataPoint[]
  layout?: 'vertical' | 'horizontal'
  valueSuffix?: string
  emptyMessage?: string
}

export function BarChartCard({
  title,
  data,
  layout = 'horizontal',
  valueSuffix = '',
  emptyMessage = 'Sem dados',
}: BarChartCardProps) {
  const chartHeight = layout === 'vertical' ? Math.max(180, data.length * 44 + 32) : 220

  return (
    <div
      className="rounded-xl border"
      style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}
    >
      <div className="border-b px-4 py-3" style={{ borderColor: 'var(--lux-border)' }}>
        <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
          {title}
        </h3>
      </div>
      <div className="p-4">
        {data.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-sm" style={{ color: 'var(--lux-t-400)' }}>
            {emptyMessage}
          </div>
        ) : layout === 'vertical' ? (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ReBarChart
              layout="vertical"
              data={data}
              margin={{ left: 0, right: 48, top: 4, bottom: 4 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="label"
                width={110}
                tick={{ fontSize: 12, fill: 'var(--lux-t-500)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip valueSuffix={valueSuffix} />} cursor={false} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={28}>
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]} />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  style={{ fontSize: 12, fontWeight: 600, fill: 'var(--lux-t-700)' }}
                  formatter={(v: unknown) =>
                    typeof v === 'number'
                      ? v.toLocaleString('pt-BR') + valueSuffix
                      : String(v ?? '')
                  }
                />
              </Bar>
            </ReBarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <ReBarChart data={data} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--lux-t-400)' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--lux-t-400)' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip valueSuffix={valueSuffix} />} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={40}>
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]} />
                ))}
              </Bar>
            </ReBarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
