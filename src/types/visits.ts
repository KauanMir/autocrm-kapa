import type { VisitStatus } from '@/types'

// ---------------------------------------------------------------------------
// Visit domain types
// ---------------------------------------------------------------------------

export interface VisitProfile {
  id: string
  full_name: string
  avatar_url: string | null
}

export interface VisitLead {
  id: string
  name: string
  phone: string
}

export interface Visit {
  id: string
  company_id: string
  lead_id: string
  seller_id: string
  scheduled_by: string
  scheduled_at: string
  duration_minutes: number
  location: string | null
  vehicles_to_show: string[] | null
  notes: string | null
  status: VisitStatus
  confirmation_notes: string | null
  result_notes: string | null
  result_recorded_at: string | null
  result_recorded_by: string | null
  no_show_reason: string | null
  rescheduled_to: string | null
  cancelled_at: string | null
  cancelled_reason: string | null
  created_at: string
  updated_at: string
}

export interface VisitWithRelations extends Visit {
  lead: VisitLead | null
  seller: VisitProfile | null
  scheduled_by_profile: VisitProfile | null
  result_recorded_by_profile?: VisitProfile | null
}

// ---------------------------------------------------------------------------
// Dashboard metrics
// ---------------------------------------------------------------------------

export interface VisitMetrics {
  todayScheduled: number
  confirmed: number
  done: number
  noShow: number
  cancelled: number
}

// ---------------------------------------------------------------------------
// Pagination result
// ---------------------------------------------------------------------------

export interface VisitsPage {
  visits: VisitWithRelations[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
