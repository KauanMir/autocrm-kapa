'use client'

import { useRouter } from 'next/navigation'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
  LabelList,
} from 'recharts'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { FunnelStageData } from '@/types/dashboard'

interface FunnelChartProps {
  stages: FunnelStageData[]
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ value: number; payload: { name: string } }>
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-background px-3 py-2 shadow-md text-sm">
      <p className="font-medium">{payload[0].payload.name}</p>
      <p className="text-muted-foreground">
        {payload[0].value.toLocaleString('pt-BR')} leads
      </p>
    </div>
  )
}

export function FunnelChart({ stages }: FunnelChartProps) {
  const router = useRouter()
  const total = stages.reduce((sum, s) => sum + s.leadCount, 0)

  const data = stages.map((s) => ({
    name: s.name,
    value: s.leadCount,
    fill: s.color,
    stageId: s.id,
  }))

  if (stages.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Funil de Vendas</CardTitle>
        </CardHeader>
        <CardContent className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          Nenhuma etapa de pipeline configurada.
        </CardContent>
      </Card>
    )
  }

  const chartHeight = Math.max(180, stages.length * 48 + 40)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Funil de Vendas</CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            layout="vertical"
            data={data}
            margin={{ left: 0, right: 48, top: 4, bottom: 4 }}
            onClick={(d: unknown) => {
              const payload = (d as { activePayload?: Array<{ payload?: { stageId?: string } }> })
                ?.activePayload?.[0]?.payload
              if (payload?.stageId) router.push(`/pipeline?stage=${payload.stageId}`)
            }}
            style={{ cursor: 'pointer' }}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fontSize: 13, fill: 'hsl(var(--foreground))' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={false} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={28}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
              <LabelList
                dataKey="value"
                position="right"
                style={{ fontSize: 13, fontWeight: 600, fill: 'hsl(var(--foreground))' }}
                formatter={(v: unknown) =>
                  typeof v === 'number' ? v.toLocaleString('pt-BR') : String(v ?? '')
                }
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <p className="mt-2 px-4 text-xs text-muted-foreground">
          Total no funil:{' '}
          <span className="font-semibold text-foreground">
            {total.toLocaleString('pt-BR')}
          </span>{' '}
          leads · Clique em uma etapa para filtrar o pipeline
        </p>
      </CardContent>
    </Card>
  )
}
