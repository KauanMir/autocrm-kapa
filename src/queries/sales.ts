import { createClient } from '@/lib/supabase/server'
import { escapeLikeWildcards } from '@/lib/utils'
import type { SaleWithRelations, SaleMetrics, SalesPage } from '@/types/sales'
import type { SaleStatus } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PAGE_SIZE = 25

const SALE_SELECT = `
  *,
  lead:leads(id, name, phone),
  seller:profiles!sales_seller_id_fkey(id, full_name, avatar_url),
  negotiation:negotiations!sales_negotiation_id_fkey(id, vehicle, vehicle_year)
` as const

const SALE_DETAIL_SELECT = `
  *,
  lead:leads(id, name, phone),
  seller:profiles!sales_seller_id_fkey(id, full_name, avatar_url),
  negotiation:negotiations!sales_negotiation_id_fkey(id, vehicle, vehicle_year),
  delivery_confirmed_by_profile:profiles!sales_delivery_confirmed_by_fkey(id, full_name, avatar_url),
  cancelled_by_profile:profiles!sales_cancelled_by_fkey(id, full_name, avatar_url)
` as const

// ---------------------------------------------------------------------------
// getSales — paginated list with filters
// ---------------------------------------------------------------------------

interface GetSalesOptions {
  companyId: string
  q?: string
  status?: SaleStatus | ''
  sellerId?: string
  dateFrom?: string
  dateTo?: string
  page?: number
}

export async function getSales(options: GetSalesOptions): Promise<SalesPage> {
  const { companyId, q, status, sellerId, dateFrom, dateTo, page = 1 } = options
  const offset = (page - 1) * PAGE_SIZE
  const supabase = await createClient()

  let query = supabase
    .from('sales')
    .select(SALE_SELECT, { count: 'exact' })
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (q) {
    const safe = escapeLikeWildcards(q.trim())
    const { data: matchingLeads } = await supabase
      .from('leads')
      .select('id')
      .eq('company_id', companyId)
      .or(`name.ilike.%${safe}%,phone.ilike.%${safe}%`)
      .limit(100)

    if (!matchingLeads || matchingLeads.length === 0) {
      return { sales: [], total: 0, page, pageSize: PAGE_SIZE, totalPages: 0 }
    }
    query = query.in(
      'lead_id',
      matchingLeads.map((l) => l.id)
    )
  }

  if (status) query = query.eq('status', status)
  if (sellerId) query = query.eq('seller_id', sellerId)
  if (dateFrom) query = query.gte('closed_at', `${dateFrom}T00:00:00`)
  if (dateTo) query = query.lte('closed_at', `${dateTo}T23:59:59`)

  const { data, error, count } = await query

  if (error) throw error

  const total = count ?? 0

  return {
    sales: (data ?? []) as unknown as SaleWithRelations[],
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(total / PAGE_SIZE),
  }
}

// ---------------------------------------------------------------------------
// getSale — single with full relations
// ---------------------------------------------------------------------------

export async function getSale(id: string): Promise<SaleWithRelations | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return null

  const { data, error } = await supabase
    .from('sales')
    .select(SALE_DETAIL_SELECT)
    .eq('id', id)
    .eq('company_id', companyId)
    .single()

  if (error) return null
  return data as unknown as SaleWithRelations
}

// ---------------------------------------------------------------------------
// getSaleMetrics — dashboard counts + total revenue
// ---------------------------------------------------------------------------

export async function getSaleMetrics(companyId: string): Promise<SaleMetrics> {
  const supabase = await createClient()

  const [pendingRes, deliveredRes, cancelledRes, revenueRes] = await Promise.all([
    supabase
      .from('sales')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'pendente_entrega'),

    supabase
      .from('sales')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'entregue'),

    supabase
      .from('sales')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'cancelada'),

    supabase
      .from('sales')
      .select('final_price')
      .eq('company_id', companyId)
      .neq('status', 'cancelada'),
  ])

  const totalRevenue = (revenueRes.data ?? []).reduce(
    (sum, s) => sum + ((s as { final_price: number }).final_price ?? 0),
    0
  )

  return {
    pendingDelivery: pendingRes.count ?? 0,
    delivered: deliveredRes.count ?? 0,
    cancelled: cancelledRes.count ?? 0,
    totalRevenue,
  }
}
