import { createClient } from '@/lib/supabase/server'
import {
  filtersToTimestamps,
  dateRange,
  groupByDay,
  formatChartDay,
  pct,
} from '@/lib/report-dates'
import type { ReportFilters, LeadsReportData, ChartDataPoint } from '@/types/reports'

const ORIGIN_LABELS: Record<string, string> = {
  visita_fisica: 'Visita Física',
  telefone: 'Telefone',
  indicacao: 'Indicação',
  portal: 'Portal',
  site: 'Site',
  outro: 'Outro',
}

export async function getLeadsReport(
  companyId: string,
  filters: ReportFilters
): Promise<LeadsReportData> {
  const supabase = await createClient()
  const { start, end } = filtersToTimestamps(filters)

  // Build base query
  let q = supabase
    .from('leads')
    .select('id, status, origin, created_at')
    .eq('company_id', companyId)
    .is('deleted_at', null)
    .gte('created_at', start)
    .lte('created_at', end)

  if (filters.seller_id) {
    q = q.eq('assigned_to', filters.seller_id)
  }

  const { data: rows } = await q.limit(2000)
  const leads = (rows ?? []) as { id: string; status: string; origin: string | null; created_at: string }[]

  // KPIs
  const total = leads.length
  const novo = leads.filter((l) => l.status === 'novo').length
  const qualificado = leads.filter((l) => l.status === 'qualificado').length
  const perdido = leads.filter((l) => l.status === 'perdido').length
  const convertido = leads.filter((l) => l.status === 'convertido').length

  // Leads by day — fill all days in range with 0
  const dayMap = groupByDay(leads.map((l) => l.created_at))
  const allDays = dateRange(filters.date_from, filters.date_to)
  const byDay: ChartDataPoint[] = allDays.map((d) => ({
    label: formatChartDay(d),
    value: dayMap[d] ?? 0,
  }))

  // Leads by origin
  const originMap: Record<string, { total: number; converted: number }> = {}
  for (const lead of leads) {
    const key = lead.origin ?? 'outro'
    if (!originMap[key]) originMap[key] = { total: 0, converted: 0 }
    originMap[key].total++
    if (lead.status === 'convertido') originMap[key].converted++
  }

  const byOrigin: ChartDataPoint[] = Object.entries(originMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([key, v]) => ({
      label: ORIGIN_LABELS[key] ?? key,
      value: v.total,
    }))

  const originTable = Object.entries(originMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([key, v]) => ({
      origin: key,
      label: ORIGIN_LABELS[key] ?? key,
      total: v.total,
      converted: v.converted,
      rate: pct(v.converted, v.total),
    }))

  return {
    kpis: {
      total,
      novo,
      qualificado,
      perdido,
      convertido,
      conversionRate: pct(convertido, total),
    },
    byDay,
    byOrigin,
    originTable,
  }
}
