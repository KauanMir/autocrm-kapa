import { createClient } from '@/lib/supabase/server'
import { escapeLikeWildcards } from '@/lib/utils'
import type { VisitWithRelations, VisitMetrics, VisitsPage } from '@/types/visits'
import type { VisitStatus } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PAGE_SIZE = 25

const VISIT_SELECT = `
  *,
  lead:leads(id, name, phone),
  seller:profiles!visits_seller_id_fkey(id, full_name, avatar_url),
  scheduled_by_profile:profiles!visits_scheduled_by_fkey(id, full_name, avatar_url)
` as const

const VISIT_DETAIL_SELECT = `
  *,
  lead:leads(id, name, phone),
  seller:profiles!visits_seller_id_fkey(id, full_name, avatar_url),
  scheduled_by_profile:profiles!visits_scheduled_by_fkey(id, full_name, avatar_url),
  result_recorded_by_profile:profiles!visits_result_recorded_by_fkey(id, full_name, avatar_url)
` as const

// ---------------------------------------------------------------------------
// getVisits — paginated list with filters
// ---------------------------------------------------------------------------

interface GetVisitsOptions {
  companyId: string
  q?: string
  status?: VisitStatus | ''
  sellerId?: string
  dateFrom?: string
  dateTo?: string
  page?: number
}

export async function getVisits(options: GetVisitsOptions): Promise<VisitsPage> {
  const { companyId, q, status, sellerId, dateFrom, dateTo, page = 1 } = options
  const offset = (page - 1) * PAGE_SIZE
  const supabase = await createClient()

  let query = supabase
    .from('visits')
    .select(VISIT_SELECT, { count: 'exact' })
    .eq('company_id', companyId)
    .order('scheduled_at', { ascending: true })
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
      return { visits: [], total: 0, page, pageSize: PAGE_SIZE, totalPages: 0 }
    }
    query = query.in(
      'lead_id',
      matchingLeads.map((l) => l.id)
    )
  }

  if (status) query = query.eq('status', status)
  if (sellerId) query = query.eq('seller_id', sellerId)
  if (dateFrom) query = query.gte('scheduled_at', `${dateFrom}T00:00:00`)
  if (dateTo) query = query.lte('scheduled_at', `${dateTo}T23:59:59`)

  const { data, error, count } = await query

  if (error) throw error

  const total = count ?? 0

  return {
    visits: (data ?? []) as unknown as VisitWithRelations[],
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(total / PAGE_SIZE),
  }
}

// ---------------------------------------------------------------------------
// getVisit — single visit with full relations
// ---------------------------------------------------------------------------

export async function getVisit(id: string): Promise<VisitWithRelations | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return null

  const { data, error } = await supabase
    .from('visits')
    .select(VISIT_DETAIL_SELECT)
    .eq('id', id)
    .eq('company_id', companyId)
    .single()

  if (error) return null
  return data as unknown as VisitWithRelations
}

// ---------------------------------------------------------------------------
// getVisitsForLead — all visits for a specific lead
// ---------------------------------------------------------------------------

export async function getVisitsForLead(leadId: string): Promise<VisitWithRelations[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return []

  const { data, error } = await supabase
    .from('visits')
    .select(VISIT_SELECT)
    .eq('lead_id', leadId)
    .eq('company_id', companyId)
    .order('scheduled_at', { ascending: false })

  if (error) return []
  return data as unknown as VisitWithRelations[]
}

// ---------------------------------------------------------------------------
// getVisitMetrics — dashboard summary
// ---------------------------------------------------------------------------

export async function getVisitMetrics(companyId: string): Promise<VisitMetrics> {
  const supabase = await createClient()

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date()
  todayEnd.setHours(23, 59, 59, 999)

  const [todayRes, confirmedRes, doneRes, noShowRes, cancelledRes] = await Promise.all([
    supabase
      .from('visits')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .in('status', ['agendada', 'confirmada'])
      .gte('scheduled_at', todayStart.toISOString())
      .lte('scheduled_at', todayEnd.toISOString()),

    supabase
      .from('visits')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'confirmada'),

    supabase
      .from('visits')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'realizada'),

    supabase
      .from('visits')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'nao_compareceu'),

    supabase
      .from('visits')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'cancelada'),
  ])

  return {
    todayScheduled: todayRes.count ?? 0,
    confirmed: confirmedRes.count ?? 0,
    done: doneRes.count ?? 0,
    noShow: noShowRes.count ?? 0,
    cancelled: cancelledRes.count ?? 0,
  }
}

// ---------------------------------------------------------------------------
// getVisitsForCalendar — all visits in a month range
// ---------------------------------------------------------------------------

export async function getVisitsForCalendar(
  companyId: string,
  year: number,
  month: number
): Promise<VisitWithRelations[]> {
  const supabase = await createClient()

  const startOf = new Date(year, month - 1, 1).toISOString()
  const endOf = new Date(year, month, 0, 23, 59, 59, 999).toISOString()

  const { data, error } = await supabase
    .from('visits')
    .select(VISIT_SELECT)
    .eq('company_id', companyId)
    .gte('scheduled_at', startOf)
    .lte('scheduled_at', endOf)
    .order('scheduled_at', { ascending: true })

  if (error) return []
  return data as unknown as VisitWithRelations[]
}

// ---------------------------------------------------------------------------
// searchLeadsForVisitForm — lead search for visit creation
// ---------------------------------------------------------------------------

export async function searchLeadsForVisitForm(
  q: string,
  companyId: string
): Promise<Array<{ id: string; name: string; phone: string }>> {
  if (!q || q.trim().length < 2) return []

  const supabase = await createClient()
  const safe = escapeLikeWildcards(q.trim())

  const { data } = await supabase
    .from('leads')
    .select('id, name, phone')
    .eq('company_id', companyId)
    .is('deleted_at', null)
    .or(`name.ilike.%${safe}%,phone.ilike.%${safe}%`)
    .limit(8)

  return data ?? []
}
