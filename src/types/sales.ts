import type { SaleStatus, PaymentMethod } from '@/types'

// ---------------------------------------------------------------------------
// Sale domain types
// ---------------------------------------------------------------------------

export interface SaleProfile {
  id: string
  full_name: string
  avatar_url: string | null
}

export interface SaleLead {
  id: string
  name: string
  phone: string
}

export interface SaleNegotiation {
  id: string
  vehicle: string
  vehicle_year: number | null
}

export interface Sale {
  id: string
  company_id: string
  negotiation_id: string
  lead_id: string
  seller_id: string
  vehicle: string
  vehicle_year: number | null
  vehicle_color: string | null
  vehicle_plate: string | null
  vehicle_chassis: string | null
  final_price: number
  down_payment: number | null
  trade_in_value: number | null
  payment_method: PaymentMethod
  installments: number | null
  extras_included: string | null
  status: SaleStatus
  closed_at: string
  expected_delivery_at: string | null
  delivered_at: string | null
  delivery_confirmed_by: string | null
  delivery_notes: string | null
  cancelled_at: string | null
  cancelled_reason: string | null
  cancelled_by: string | null
  created_at: string
  updated_at: string
}

export interface SaleWithRelations extends Sale {
  lead: SaleLead | null
  seller: SaleProfile | null
  delivery_confirmed_by_profile?: SaleProfile | null
  cancelled_by_profile?: SaleProfile | null
  negotiation: SaleNegotiation | null
}

// ---------------------------------------------------------------------------
// Dashboard metrics
// ---------------------------------------------------------------------------

export interface SaleMetrics {
  pendingDelivery: number
  delivered: number
  cancelled: number
  totalRevenue: number
}

// ---------------------------------------------------------------------------
// Pagination result
// ---------------------------------------------------------------------------

export interface SalesPage {
  sales: SaleWithRelations[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
