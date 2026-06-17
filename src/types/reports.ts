// =============================================================================
// AutoCRM — Reports & Analytics TypeScript Types
// =============================================================================

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

export interface ReportFilters {
  date_from: string   // 'YYYY-MM-DD'
  date_to: string     // 'YYYY-MM-DD'
  seller_id?: string  // optional seller filter
}

export type DateRangePreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '30d'
  | 'this_month'
  | 'last_month'
  | 'custom'

// ---------------------------------------------------------------------------
// Generic chart primitives
// ---------------------------------------------------------------------------

export interface ChartDataPoint {
  label: string
  value: number
  color?: string
}

// ---------------------------------------------------------------------------
// Sprint 12.2 — Leads Report
// ---------------------------------------------------------------------------

export interface LeadsKpis {
  total: number
  novo: number
  qualificado: number
  perdido: number
  convertido: number
  conversionRate: number  // 0–100
}

export interface LeadsByOriginRow {
  origin: string
  label: string
  total: number
  converted: number
  rate: number  // 0–100
}

export interface LeadsReportData {
  kpis: LeadsKpis
  byDay: ChartDataPoint[]
  byOrigin: ChartDataPoint[]
  originTable: LeadsByOriginRow[]
}

// ---------------------------------------------------------------------------
// Sprint 12.3 — Pipeline Report
// ---------------------------------------------------------------------------

export interface PipelineKpis {
  activeLeads: number
  wonLeads: number
  lostLeads: number
  conversionRate: number  // 0–100
}

export interface PipelineStageRow {
  stage: string
  leads: number
  percentage: number
  color: string | null
}

export interface PipelineReportData {
  kpis: PipelineKpis
  byStage: ChartDataPoint[]
  stageTable: PipelineStageRow[]
}

// ---------------------------------------------------------------------------
// Sprint 12.4 — Visits Report
// ---------------------------------------------------------------------------

export interface VisitsKpis {
  scheduled: number
  confirmed: number
  done: number
  noShow: number
  showRate: number  // 0–100
}

export interface VisitsBySellerRow {
  seller: string
  scheduled: number
  done: number
  noShow: number
  rate: number  // 0–100
}

export interface VisitsReportData {
  kpis: VisitsKpis
  byDay: ChartDataPoint[]
  bySeller: VisitsBySellerRow[]
}

// ---------------------------------------------------------------------------
// Sprint 12.5 — Negotiations Report
// ---------------------------------------------------------------------------

export interface NegotiationsKpis {
  open: number
  approved: number
  lost: number
  total: number
  approvalRate: number  // 0–100
}

export interface NegotiationsBySellerRow {
  seller: string
  open: number
  approved: number
  lost: number
  rate: number  // 0–100
}

export interface NegotiationsReportData {
  kpis: NegotiationsKpis
  byDay: ChartDataPoint[]
  bySeller: NegotiationsBySellerRow[]
}

// ---------------------------------------------------------------------------
// Sprint 12.6 — Sellers Performance
// ---------------------------------------------------------------------------

export interface SellersKpis {
  totalSellers: number
  avgLeads: number
  avgVisits: number
  avgConversion: number  // 0–100
}

export interface SellerMetricsRow {
  id: string
  name: string
  avatarUrl: string | null
  leads: number
  visits: number
  negotiations: number
  converted: number
  conversionRate: number  // 0–100
}

export interface SellersReportData {
  kpis: SellersKpis
  sellers: SellerMetricsRow[]
}

// ---------------------------------------------------------------------------
// Sprint 12.7 — Summary card per module
// ---------------------------------------------------------------------------

export interface ReportSummaryCard {
  title: string
  kpi: number
  kpiLabel: string
  trend: number | null   // delta vs previous period
  href: string
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple'
}
