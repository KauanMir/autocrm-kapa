'use client'

import {
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import type { ChartDataPoint } from '@/types/reports'

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
  valueSuffix?: string
}

function CustomTooltip({ active, payload, label, valueSuffix = '' }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-lg border px-3 py-2 shadow-lg text-sm"
      style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)' }}
    >
      <p className="font-medium" style={{ color: 'var(--lux-t-900)' }}>{label}</p>
      <p style={{ color: 'var(--lux-t-500)' }}>
        {payload[0].value.toLocaleString('pt-BR')}{valueSuffix}
      </p>
    </div>
  )
}

interface LineChartCardProps {
  title: string
  data: ChartDataPoint[]
  color?: string
  valueSuffix?: string
  emptyMessage?: string
}

export function LineChartCard({
  title,
  data,
  color = 'hsl(var(--primary))',
  valueSuffix = '',
  emptyMessage = 'Sem dados',
}: LineChartCardProps) {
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
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <ReLineChart data={data} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--lux-t-400)' }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--lux-t-400)' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip valueSuffix={valueSuffix} />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </ReLineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
