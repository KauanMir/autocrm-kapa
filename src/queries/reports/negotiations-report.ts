import { createClient } from '@/lib/supabase/server'
import {
  filtersToTimestamps,
  dateRange,
  groupByDay,
  formatChartDay,
  pct,
} from '@/lib/report-dates'
import type { ReportFilters, NegotiationsReportData, ChartDataPoint } from '@/types/reports'

export async function getNegotiationsReport(
  companyId: string,
  filters: ReportFilters
): Promise<NegotiationsReportData> {
  const supabase = await createClient()
  const { start, end } = filtersToTimestamps(filters)

  let q = supabase
    .from('negotiations')
    .select('id, status, created_at, seller:profiles!negotiations_seller_id_fkey(id, full_name)')
    .eq('company_id', companyId)
    .gte('created_at', start)
    .lte('created_at', end)

  if (filters.seller_id) {
    q = q.eq('seller_id', filters.seller_id)
  }

  const { data: rows } = await q.limit(2000)

  type RawNeg = {
    id: string
    status: string
    created_at: string
    seller: { id: string; full_name: string } | null
  }

  const negs = (rows ?? []) as unknown as RawNeg[]

  const total = negs.length
  const open = negs.filter((n) => ['aberta', 'aguardando_aprovacao', 'aprovada'].includes(n.status)).length
  const approved = negs.filter((n) => n.status === 'fechada').length
  const lost = negs.filter((n) => n.status === 'perdida').length

  // By day
  const dayMap = groupByDay(negs.map((n) => n.created_at))
  const allDays = dateRange(filters.date_from, filters.date_to)
  const byDay: ChartDataPoint[] = allDays.map((d) => ({
    label: formatChartDay(d),
    value: dayMap[d] ?? 0,
  }))

  // By seller
  const sellerMap: Record<string, { name: string; open: number; approved: number; lost: number }> = {}
  for (const n of negs) {
    const sid = n.seller?.id ?? 'unknown'
    const sname = n.seller?.full_name ?? 'Sem vendedor'
    if (!sellerMap[sid]) sellerMap[sid] = { name: sname, open: 0, approved: 0, lost: 0 }
    if (['aberta', 'aguardando_aprovacao', 'aprovada'].includes(n.status)) sellerMap[sid].open++
    if (n.status === 'fechada') sellerMap[sid].approved++
    if (n.status === 'perdida') sellerMap[sid].lost++
  }

  const bySeller = Object.values(sellerMap)
    .sort((a, b) => (b.approved + b.open) - (a.approved + a.open))
    .map((s) => ({
      seller: s.name,
      open: s.open,
      approved: s.approved,
      lost: s.lost,
      rate: pct(s.approved, s.approved + s.lost),
    }))

  return {
    kpis: {
      open,
      approved,
      lost,
      total,
      approvalRate: pct(approved, approved + lost),
    },
    byDay,
    bySeller,
  }
}
