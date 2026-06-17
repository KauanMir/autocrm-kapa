import { createClient } from '@/lib/supabase/server'
import type { PipelineStage, PipelineMetric, PipelineBoardData } from '@/types/pipeline'
import type { LeadWithRelations } from '@/types/leads'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const LEADS_PER_BOARD_LIMIT = 500

const LEAD_SELECT = `
  *,
  assigned_profile:profiles!leads_assigned_to_fkey(id, full_name, avatar_url),
  created_profile:profiles!leads_created_by_fkey(id, full_name, avatar_url),
  stage:pipeline_stages(id, name, color)
` as const

// ---------------------------------------------------------------------------
// getPipelineStages — ordered stages for a company
// ---------------------------------------------------------------------------

export async function getPipelineStages(companyId: string): Promise<PipelineStage[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('pipeline_stages')
    .select('*')
    .eq('company_id', companyId)
    .order('position', { ascending: true })

  if (error) return []
  return data as PipelineStage[]
}

// ---------------------------------------------------------------------------
// getPipelineBoardData — all data for the Kanban view
// ---------------------------------------------------------------------------

interface GetPipelineBoardOptions {
  companyId: string
  q?: string
  assignedTo?: string
  origin?: string
  urgency?: string
}

export async function getPipelineBoardData(
  options: GetPipelineBoardOptions
): Promise<PipelineBoardData> {
  const { companyId, q, assignedTo, origin, urgency } = options
  const supabase = await createClient()

  // Fetch stages
  const { data: stages, error: stagesError } = await supabase
    .from('pipeline_stages')
    .select('*')
    .eq('company_id', companyId)
    .order('position', { ascending: true })

  if (stagesError || !stages) {
    return { stages: [], leadsByStage: {}, metrics: [], unstagedCount: 0 }
  }

  // Fetch leads (non-deleted)
  let leadsQuery = supabase
    .from('leads')
    .select(LEAD_SELECT)
    .eq('company_id', companyId)
    .is('deleted_at', null)
    .order('last_activity_at', { ascending: false, nullsFirst: false })
    .limit(LEADS_PER_BOARD_LIMIT)

  if (q) {
    const safe = q.trim()
    leadsQuery = leadsQuery.or(
      `name.ilike.%${safe}%,phone.ilike.%${safe}%,email.ilike.%${safe}%`
    )
  }
  if (assignedTo) {
    leadsQuery = leadsQuery.eq('assigned_to', assignedTo)
  }
  if (origin) {
    leadsQuery = leadsQuery.eq(
      'origin',
      origin as 'visita_fisica' | 'telefone' | 'indicacao' | 'portal' | 'site' | 'outro'
    )
  }
  if (urgency) {
    leadsQuery = leadsQuery.eq('urgency', urgency as 'baixa' | 'media' | 'alta')
  }

  const { data: leads } = await leadsQuery

  const allLeads = (leads ?? []) as unknown as LeadWithRelations[]

  // Group leads by stage
  const stageIds = new Set(stages.map((s) => s.id))
  const defaultStage = stages.find((s) => s.is_default_entry) ?? stages[0]

  const leadsByStage: Record<string, LeadWithRelations[]> = {}
  stages.forEach((s) => {
    leadsByStage[s.id] = []
  })

  let unstagedCount = 0

  for (const lead of allLeads) {
    const stageId = lead.current_stage_id

    if (stageId && stageIds.has(stageId)) {
      leadsByStage[stageId].push(lead)
    } else if (defaultStage) {
      // Leads without a stage go into the default entry stage
      leadsByStage[defaultStage.id].push(lead)
      unstagedCount++
    }
  }

  // Compute metrics
  const metrics: PipelineMetric[] = stages.map((stage) => ({
    stageId: stage.id,
    stageName: stage.name,
    color: stage.color,
    count: leadsByStage[stage.id]?.length ?? 0,
    isWon: stage.is_won,
    isLost: stage.is_lost,
  }))

  return {
    stages: stages as PipelineStage[],
    leadsByStage,
    metrics,
    unstagedCount,
  }
}

// ---------------------------------------------------------------------------
// getLeadActivitiesForQuickView — last 5 activities for quick view
// ---------------------------------------------------------------------------

export async function getLeadActivitiesForQuickView(leadId: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('lead_activities')
    .select('*, user:profiles(id, full_name, avatar_url)')
    .eq('lead_id', leadId)
    .order('created_at', { ascending: false })
    .limit(5)

  return data ?? []
}
