import type { NegotiationStatus, PaymentMethod, LossReason } from '@/types'

// ---------------------------------------------------------------------------
// Negotiation domain types
// ---------------------------------------------------------------------------

export interface NegotiationProfile {
  id: string
  full_name: string
  avatar_url: string | null
}

export interface NegotiationLead {
  id: string
  name: string
  phone: string
}

export interface Negotiation {
  id: string
  company_id: string
  lead_id: string
  seller_id: string
  visit_id: string | null
  created_by: string
  vehicle: string
  vehicle_year: number | null
  vehicle_color: string | null
  vehicle_plate: string | null
  list_price: number | null
  proposed_price: number
  final_price: number | null
  discount_amount: number | null
  discount_percent: number | null
  payment_method: PaymentMethod
  installments: number | null
  down_payment: number | null
  trade_in_vehicle: string | null
  trade_in_value: number | null
  extras_included: string | null
  status: NegotiationStatus
  approval_requested_at: string | null
  approved_by: string | null
  approved_at: string | null
  approval_notes: string | null
  lost_reason: LossReason | null
  lost_reason_notes: string | null
  lost_at: string | null
  closed_at: string | null
  created_at: string
  updated_at: string
}

export interface NegotiationWithRelations extends Negotiation {
  lead: NegotiationLead | null
  seller: NegotiationProfile | null
  created_by_profile: NegotiationProfile | null
  approved_by_profile?: NegotiationProfile | null
}

// ---------------------------------------------------------------------------
// Proposals — append-only history
// ---------------------------------------------------------------------------

export interface Proposal {
  id: string
  company_id: string
  negotiation_id: string
  proposed_by: string | null
  direction: 'seller_to_client' | 'client_to_seller'
  price: number
  payment_method: PaymentMethod | null
  down_payment: number | null
  installments: number | null
  extras: string | null
  notes: string | null
  created_at: string
}

export interface ProposalWithRelations extends Proposal {
  proposed_by_profile: NegotiationProfile | null
}

// ---------------------------------------------------------------------------
// Dashboard metrics
// ---------------------------------------------------------------------------

export interface NegotiationMetrics {
  open: number
  pendingApproval: number
  approved: number
  closed: number
  lost: number
}

// ---------------------------------------------------------------------------
// Pagination result
// ---------------------------------------------------------------------------

export interface NegotiationsPage {
  negotiations: NegotiationWithRelations[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
