import { createClient } from '@/lib/supabase/server'
import type { PipelineStage } from '@/types/pipeline'

export interface StageWithLeadCount extends PipelineStage {
  lead_count: number
}

export async function getStagesWithLeadCount(
  companyId: string
): Promise<StageWithLeadCount[]> {
  const supabase = await createClient()

  const { data: stages } = await supabase
    .from('pipeline_stages')
    .select('*')
    .eq('company_id', companyId)
    .order('position', { ascending: true })

  if (!stages || stages.length === 0) return []

  const stageIds = stages.map((s) => s.id)

  // Count active leads per stage
  const { data: counts } = await supabase
    .from('leads')
    .select('current_stage_id')
    .in('current_stage_id', stageIds)
    .is('deleted_at', null)

  const countMap: Record<string, number> = {}
  for (const row of counts ?? []) {
    if (row.current_stage_id) {
      countMap[row.current_stage_id] = (countMap[row.current_stage_id] ?? 0) + 1
    }
  }

  return (stages as PipelineStage[]).map((s) => ({
    ...s,
    lead_count: countMap[s.id] ?? 0,
  }))
}
