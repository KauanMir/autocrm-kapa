import { createClient } from '@/lib/supabase/server'
import {
  filtersToTimestamps,
  dateRange,
  groupByDay,
  formatChartDay,
  pct,
} from '@/lib/report-dates'
import type { ReportFilters, VisitsReportData, ChartDataPoint } from '@/types/reports'

export async function getVisitsReport(
  companyId: string,
  filters: ReportFilters
): Promise<VisitsReportData> {
  const supabase = await createClient()
  const { start, end } = filtersToTimestamps(filters)

  let q = supabase
    .from('visits')
    .select('id, status, scheduled_at, seller:profiles!visits_seller_id_fkey(id, full_name)')
    .eq('company_id', companyId)
    .gte('scheduled_at', start)
    .lte('scheduled_at', end)

  if (filters.seller_id) {
    q = q.eq('seller_id', filters.seller_id)
  }

  const { data: rows } = await q.limit(2000)

  type RawVisit = {
    id: string
    status: string
    scheduled_at: string
    seller: { id: string; full_name: string } | null
  }

  const visits = (rows ?? []) as unknown as RawVisit[]

  // KPIs
  const scheduled = visits.filter((v) => v.status === 'agendada').length
  const confirmed = visits.filter((v) => v.status === 'confirmada').length
  const done = visits.filter((v) => v.status === 'realizada').length
  const noShow = visits.filter((v) => v.status === 'nao_compareceu').length
  const total = visits.length

  // By day
  const dayMap = groupByDay(visits.map((v) => v.scheduled_at))
  const allDays = dateRange(filters.date_from, filters.date_to)
  const byDay: ChartDataPoint[] = allDays.map((d) => ({
    label: formatChartDay(d),
    value: dayMap[d] ?? 0,
  }))

  // By seller
  const sellerMap: Record<string, { name: string; scheduled: number; done: number; noShow: number }> = {}
  for (const v of visits) {
    const sid = v.seller?.id ?? 'unknown'
    const sname = v.seller?.full_name ?? 'Sem vendedor'
    if (!sellerMap[sid]) sellerMap[sid] = { name: sname, scheduled: 0, done: 0, noShow: 0 }
    sellerMap[sid].scheduled++
    if (v.status === 'realizada') sellerMap[sid].done++
    if (v.status === 'nao_compareceu') sellerMap[sid].noShow++
  }

  const bySeller = Object.values(sellerMap)
    .sort((a, b) => b.scheduled - a.scheduled)
    .map((s) => ({
      seller: s.name,
      scheduled: s.scheduled,
      done: s.done,
      noShow: s.noShow,
      rate: pct(s.done, s.scheduled),
    }))

  return {
    kpis: {
      scheduled,
      confirmed,
      done,
      noShow,
      showRate: pct(done, total - scheduled - confirmed),
    },
    byDay,
    bySeller,
  }
}
