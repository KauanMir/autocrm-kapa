import { createClient } from '@/lib/supabase/server'
import { filtersToTimestamps, pct } from '@/lib/report-dates'
import type { ReportFilters, SellersReportData } from '@/types/reports'

export async function getSellersReport(
  companyId: string,
  filters: ReportFilters
): Promise<SellersReportData> {
  const supabase = await createClient()
  const { start, end } = filtersToTimestamps(filters)

  // Fetch active sellers and admins
  const { data: sellersData } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url')
    .eq('company_id', companyId)
    .in('role', ['seller', 'admin'])
    .eq('is_active', true)
    .order('full_name')

  const sellers = sellersData ?? []

  if (sellers.length === 0) {
    return {
      kpis: { totalSellers: 0, avgLeads: 0, avgVisits: 0, avgConversion: 0 },
      sellers: [],
    }
  }

  // Per-seller metrics in parallel
  const metrics = await Promise.all(
    sellers.map((seller) =>
      Promise.all([
        // Leads assigned in period
        supabase
          .from('leads')
          .select('id, status', { count: 'exact' })
          .eq('company_id', companyId)
          .eq('assigned_to', seller.id)
          .is('deleted_at', null)
          .gte('created_at', start)
          .lte('created_at', end),

        // Visits done in period
        supabase
          .from('visits')
          .select('id', { count: 'exact', head: true })
          .eq('company_id', companyId)
          .eq('seller_id', seller.id)
          .eq('status', 'realizada')
          .gte('scheduled_at', start)
          .lte('scheduled_at', end),

        // Negotiations created in period
        supabase
          .from('negotiations')
          .select('id', { count: 'exact', head: true })
          .eq('company_id', companyId)
          .eq('seller_id', seller.id)
          .gte('created_at', start)
          .lte('created_at', end),
      ])
    )
  )

  const rows = sellers.map((seller, i) => {
    const [leadsRes, visitsRes, negsRes] = metrics[i]
    const leadsData = (leadsRes.data ?? []) as { id: string; status: string }[]
    const leads = leadsRes.count ?? leadsData.length
    const visits = visitsRes.count ?? 0
    const negotiations = negsRes.count ?? 0
    const converted = leadsData.filter((l) => l.status === 'convertido').length

    return {
      id: seller.id,
      name: seller.full_name,
      avatarUrl: seller.avatar_url,
      leads,
      visits,
      negotiations,
      converted,
      conversionRate: pct(converted, leads),
    }
  })

  const totalSellers = rows.length
  const avgLeads = totalSellers ? Math.round(rows.reduce((s, r) => s + r.leads, 0) / totalSellers) : 0
  const avgVisits = totalSellers ? Math.round(rows.reduce((s, r) => s + r.visits, 0) / totalSellers) : 0
  const avgConversion = totalSellers ? Math.round(rows.reduce((s, r) => s + r.conversionRate, 0) / totalSellers) : 0

  return {
    kpis: { totalSellers, avgLeads, avgVisits, avgConversion },
    sellers: rows.sort((a, b) => b.conversionRate - a.conversionRate),
  }
}
