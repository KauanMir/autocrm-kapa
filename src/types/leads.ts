import type { LeadStatus, PaymentMethod, LossReason } from '@/types'

// ---------------------------------------------------------------------------
// Lead domain types — extends the base database types
// ---------------------------------------------------------------------------

export type LeadOrigin =
  | 'visita_fisica'
  | 'telefone'
  | 'indicacao'
  | 'portal'
  | 'site'
  | 'outro'

export type LeadUrgency = 'baixa' | 'media' | 'alta'

export type LeadActivityType =
  | 'lead_created'
  | 'status_changed'
  | 'assigned'
  | 'note_added'
  | 'task_created'
  | 'visit_scheduled'
  | 'visit_result'
  | 'negotiation_opened'
  | 'negotiation_closed'
  | 'sale_created'
  | 'stage_changed'

// ---------------------------------------------------------------------------
// Joined profile for display
// ---------------------------------------------------------------------------

export interface LeadProfile {
  id: string
  full_name: string
  avatar_url: string | null
}

export interface LeadStage {
  id: string
  name: string
  color: string | null
}

// ---------------------------------------------------------------------------
// Core lead shape
// ---------------------------------------------------------------------------

export interface Lead {
  id: string
  company_id: string
  current_stage_id: string | null
  assigned_to: string | null
  created_by: string
  name: string
  phone: string
  phone_secondary: string | null
  email: string | null
  cpf: string | null
  status: LeadStatus
  interest_vehicle: string | null
  interest_year_from: number | null
  interest_year_to: number | null
  payment_method: PaymentMethod | null
  has_trade_in: boolean | null
  trade_in_vehicle: string | null
  trade_in_estimated_value: number | null
  budget: number | null
  urgency: LeadUrgency | null
  origin: LeadOrigin | null
  origin_detail: string | null
  quality_score: number | null
  notes: string | null
  last_activity_at: string | null
  last_activity_type: string | null
  lost_reason: LossReason | null
  lost_reason_notes: string | null
  lost_at: string | null
  converted_at: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

// ---------------------------------------------------------------------------
// Lead with joined data (used in list and detail views)
// ---------------------------------------------------------------------------

export interface LeadWithRelations extends Lead {
  assigned_profile: LeadProfile | null
  created_profile: LeadProfile | null
  stage: LeadStage | null
}

// ---------------------------------------------------------------------------
// Lead activity (timeline entry)
// ---------------------------------------------------------------------------

export interface LeadActivity {
  id: string
  company_id: string
  lead_id: string
  user_id: string | null
  type: LeadActivityType
  title: string
  content: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  user: LeadProfile | null
}

// ---------------------------------------------------------------------------
// Pagination result
// ---------------------------------------------------------------------------

export interface LeadsPage {
  leads: LeadWithRelations[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// ---------------------------------------------------------------------------
// Seller option for selects
// ---------------------------------------------------------------------------

export interface SellerOption {
  id: string
  full_name: string
  avatar_url: string | null
  role: string
}
