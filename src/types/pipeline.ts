import type { LeadWithRelations } from '@/types/leads'

// ---------------------------------------------------------------------------
// Pipeline domain types
// ---------------------------------------------------------------------------

export interface PipelineStage {
  id: string
  company_id: string
  name: string
  description: string | null
  position: number
  color: string | null
  is_default_entry: boolean
  is_won: boolean
  is_lost: boolean
  requires_negotiation: boolean
  created_at: string
  updated_at: string
}

export interface PipelineMetric {
  stageId: string
  stageName: string
  color: string | null
  count: number
  isWon: boolean
  isLost: boolean
}

export interface PipelineBoardData {
  stages: PipelineStage[]
  leadsByStage: Record<string, LeadWithRelations[]>
  metrics: PipelineMetric[]
  unstagedCount: number
}

export interface PipelineFiltersState {
  q: string
  assignedTo: string
  origin: string
  urgency: string
}
