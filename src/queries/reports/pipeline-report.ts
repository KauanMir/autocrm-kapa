import { createClient } from '@/lib/supabase/server'
import { pct } from '@/lib/report-dates'
import type { PipelineReportData, ChartDataPoint } from '@/types/reports'

// Pipeline report is not date-filtered — it reflects the current state of the funnel

export async function getPipelineReport(
  companyId: string
): Promise<PipelineReportData> {
  const supabase = await createClient()

  // Fetch stages
  const { data: stages } = await supabase
    .from('pipeline_stages')
    .select('id, name, color, position, is_won, is_lost')
    .eq('company_id', companyId)
    .order('position')

  if (!stages || stages.length === 0) {
    return {
      kpis: { activeLeads: 0, wonLeads: 0, lostLeads: 0, conversionRate: 0 },
      byStage: [],
      stageTable: [],
    }
  }

  // Count leads per stage in parallel
  const counts = await Promise.all(
    stages.map((stage) =>
      supabase
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', companyId)
        .eq('current_stage_id', stage.id)
        .is('deleted_at', null)
    )
  )

  type StageWithCount = {
    id: string
    name: string
    color: string | null
    position: number
    is_won: boolean
    is_lost: boolean
    count: number
  }

  const stagesWithCount: StageWithCount[] = stages.map((s, i) => ({
    ...s,
    count: counts[i].count ?? 0,
  }))

  const total = stagesWithCount.reduce((sum, s) => sum + s.count, 0)
  const wonLeads = stagesWithCount.find((s) => s.is_won)?.count ?? 0
  const lostLeads = stagesWithCount.find((s) => s.is_lost)?.count ?? 0
  const activeLeads = stagesWithCount
    .filter((s) => !s.is_won && !s.is_lost)
    .reduce((sum, s) => sum + s.count, 0)

  const byStage: ChartDataPoint[] = stagesWithCount.map((s) => ({
    label: s.name,
    value: s.count,
    color: s.color ?? '#6366f1',
  }))

  const stageTable = stagesWithCount.map((s) => ({
    stage: s.name,
    leads: s.count,
    percentage: pct(s.count, total),
    color: s.color,
  }))

  return {
    kpis: {
      activeLeads,
      wonLeads,
      lostLeads,
      conversionRate: pct(wonLeads, total),
    },
    byStage,
    stageTable,
  }
}
