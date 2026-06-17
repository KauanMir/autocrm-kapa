import { TrendingUp, TrendingDown, Trophy, Users } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import type { PipelineMetric } from '@/types/pipeline'

interface PipelineMetricsProps {
  metrics: PipelineMetric[]
  totalLeads: number
}

export function PipelineMetrics({ metrics, totalLeads }: PipelineMetricsProps) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {/* Total */}
      <Card className="flex-shrink-0">
        <CardContent className="flex items-center gap-3 px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
            <Users className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-lg font-semibold leading-none">{totalLeads}</p>
          </div>
        </CardContent>
      </Card>

      {/* Per stage */}
      {metrics.map((metric) => (
        <Card key={metric.stageId} className="flex-shrink-0">
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: metric.color ? `${metric.color}20` : undefined }}
            >
              {metric.isWon ? (
                <Trophy
                  className="h-4 w-4"
                  style={{ color: metric.color ?? undefined }}
                />
              ) : metric.isLost ? (
                <TrendingDown
                  className="h-4 w-4"
                  style={{ color: metric.color ?? undefined }}
                />
              ) : (
                <TrendingUp
                  className="h-4 w-4"
                  style={{ color: metric.color ?? undefined }}
                />
              )}
            </div>
            <div>
              <p className="max-w-[100px] truncate text-xs text-muted-foreground">
                {metric.stageName}
              </p>
              <p className="text-lg font-semibold leading-none">{metric.count}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
