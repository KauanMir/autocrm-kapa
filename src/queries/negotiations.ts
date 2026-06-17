import { createClient } from '@/lib/supabase/server'
import { escapeLikeWildcards } from '@/lib/utils'
import type {
  NegotiationWithRelations,
  NegotiationMetrics,
  NegotiationsPage,
  ProposalWithRelations,
} from '@/types/negotiations'
import type { NegotiationStatus } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PAGE_SIZE = 25

const DEAL_SELECT = `
  *,
  lead:leads(id, name, phone),
  seller:profiles!negotiations_seller_id_fkey(id, full_name, avatar_url),
  created_by_profile:profiles!negotiations_created_by_fkey(id, full_name, avatar_url)
` as const

const DEAL_DETAIL_SELECT = `
  *,
  lead:leads(id, name, phone),
  seller:profiles!negotiations_seller_id_fkey(id, full_name, avatar_url),
  created_by_profile:profiles!negotiations_created_by_fkey(id, full_name, avatar_url),
  approved_by_profile:profiles!negotiations_approved_by_fkey(id, full_name, avatar_url)
` as const

const PROPOSAL_SELECT = `
  *,
  proposed_by_profile:profiles!negotiation_proposals_proposed_by_fkey(id, full_name, avatar_url)
` as const

// ---------------------------------------------------------------------------
// getNegotiations — paginated list with filters
// ---------------------------------------------------------------------------

interface GetNegotiationsOptions {
  companyId: string
  q?: string
  status?: NegotiationStatus | ''
  sellerId?: string
  dateFrom?: string
  dateTo?: string
  page?: number
}

export async function getNegotiations(
  options: GetNegotiationsOptions
): Promise<NegotiationsPage> {
  const { companyId, q, status, sellerId, dateFrom, dateTo, page = 1 } = options
  const offset = (page - 1) * PAGE_SIZE
  const supabase = await createClient()

  let query = supabase
    .from('negotiations')
    .select(DEAL_SELECT, { count: 'exact' })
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
      return { negotiations: [], total: 0, page, pageSize: PAGE_SIZE, totalPages: 0 }
    }
    query = query.in(
      'lead_id',
      matchingLeads.map((l) => l.id)
    )
  }

  if (status) query = query.eq('status', status)
  if (sellerId) query = query.eq('seller_id', sellerId)
  if (dateFrom) query = query.gte('created_at', `${dateFrom}T00:00:00`)
  if (dateTo) query = query.lte('created_at', `${dateTo}T23:59:59`)

  const { data, error, count } = await query

  if (error) throw error

  const total = count ?? 0

  return {
    negotiations: (data ?? []) as unknown as NegotiationWithRelations[],
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(total / PAGE_SIZE),
  }
}

// ---------------------------------------------------------------------------
// getNegotiation — single with full relations
// ---------------------------------------------------------------------------

export async function getNegotiation(id: string): Promise<NegotiationWithRelations | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return null

  const { data, error } = await supabase
    .from('negotiations')
    .select(DEAL_DETAIL_SELECT)
    .eq('id', id)
    .eq('company_id', companyId)
    .single()

  if (error) return null
  return data as unknown as NegotiationWithRelations
}

// ---------------------------------------------------------------------------
// getNegotiationsForLead — all negotiations for a specific lead
// ---------------------------------------------------------------------------

export async function getNegotiationsForLead(
  leadId: string
): Promise<NegotiationWithRelations[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return []

  const { data, error } = await supabase
    .from('negotiations')
    .select(DEAL_SELECT)
    .eq('lead_id', leadId)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (error) return []
  return data as unknown as NegotiationWithRelations[]
}

// ---------------------------------------------------------------------------
// getNegotiationMetrics — dashboard counts
// ---------------------------------------------------------------------------

export async function getNegotiationMetrics(companyId: string): Promise<NegotiationMetrics> {
  const supabase = await createClient()

  const [openRes, pendingRes, approvedRes, closedRes, lostRes] = await Promise.all([
    supabase
      .from('negotiations')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'aberta'),

    supabase
      .from('negotiations')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'aguardando_aprovacao'),

    supabase
      .from('negotiations')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'aprovada'),

    supabase
      .from('negotiations')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'fechada'),

    supabase
      .from('negotiations')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'perdida'),
  ])

  return {
    open: openRes.count ?? 0,
    pendingApproval: pendingRes.count ?? 0,
    approved: approvedRes.count ?? 0,
    closed: closedRes.count ?? 0,
    lost: lostRes.count ?? 0,
  }
}

// ---------------------------------------------------------------------------
// getProposals — all proposals for a negotiation (chronological)
// negotiation_proposals is not in the generated DB types — use any cast
// ---------------------------------------------------------------------------

export async function getProposals(negotiationId: string): Promise<ProposalWithRelations[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return []

  const { data, error } = await supabase
    .from('negotiation_proposals')
    .select(PROPOSAL_SELECT)
    .eq('negotiation_id', negotiationId)
    .eq('company_id', companyId)
    .order('created_at', { ascending: true })

  if (error) return []
  return (data ?? []) as unknown as ProposalWithRelations[]
}

// ---------------------------------------------------------------------------
// searchLeadsForDealForm — lead search for negotiation creation
// ---------------------------------------------------------------------------

export async function searchLeadsForDealForm(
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
