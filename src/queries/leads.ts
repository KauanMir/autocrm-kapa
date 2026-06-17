import { createClient } from '@/lib/supabase/server'
import { escapeLikeWildcards } from '@/lib/utils'
import type { LeadWithRelations, LeadActivity, LeadsPage, SellerOption } from '@/types/leads'
import type { LeadStatus } from '@/types'
import type { LeadOrigin } from '@/types/leads'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PAGE_SIZE = 25

const LEAD_SELECT = `
  *,
  assigned_profile:profiles!leads_assigned_to_fkey(id, full_name, avatar_url),
  created_profile:profiles!leads_created_by_fkey(id, full_name, avatar_url),
  stage:pipeline_stages(id, name, color)
` as const

// ---------------------------------------------------------------------------
// getLeads — paginated list with filters
// ---------------------------------------------------------------------------

interface GetLeadsOptions {
  companyId: string
  q?: string
  status?: LeadStatus | ''
  origin?: LeadOrigin | ''
  assignedTo?: string
  page?: number
}

export async function getLeads(options: GetLeadsOptions): Promise<LeadsPage> {
  const { companyId, q, status, origin, assignedTo, page = 1 } = options
  const offset = (page - 1) * PAGE_SIZE

  const supabase = await createClient()

  let query = supabase
    .from('leads')
    .select(LEAD_SELECT, { count: 'exact' })
    .eq('company_id', companyId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (q) {
    const safe = escapeLikeWildcards(q.trim())
    query = query.or(
      `name.ilike.%${safe}%,phone.ilike.%${safe}%,email.ilike.%${safe}%`
    )
  }

  if (status) {
    query = query.eq('status', status)
  }

  if (origin) {
    query = query.eq('origin', origin)
  }

  if (assignedTo) {
    query = query.eq('assigned_to', assignedTo)
  }

  const { data, error, count } = await query

  if (error) throw error

  const total = count ?? 0

  return {
    leads: (data ?? []) as unknown as LeadWithRelations[],
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(total / PAGE_SIZE),
  }
}

// ---------------------------------------------------------------------------
// getLead — single lead with all relations
// ---------------------------------------------------------------------------

export async function getLead(id: string): Promise<LeadWithRelations | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return null

  const { data, error } = await supabase
    .from('leads')
    .select(LEAD_SELECT)
    .eq('id', id)
    .eq('company_id', companyId)
    .is('deleted_at', null)
    .single()

  if (error) return null
  return data as unknown as LeadWithRelations
}

// ---------------------------------------------------------------------------
// getLeadActivities — timeline ordered newest first
// ---------------------------------------------------------------------------

export async function getLeadActivities(leadId: string): Promise<LeadActivity[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return []

  const { data, error } = await supabase
    .from('lead_activities')
    .select(`*, user:profiles(id, full_name, avatar_url)`)
    .eq('lead_id', leadId)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (error) return []
  return data as unknown as LeadActivity[]
}

// ---------------------------------------------------------------------------
// checkPhoneDuplicate — detect duplicate phone within same company
// ---------------------------------------------------------------------------

export async function checkPhoneDuplicate(
  phone: string,
  companyId: string,
  excludeId?: string
): Promise<{ exists: boolean; leadId?: string }> {
  const supabase = await createClient()
  const normalized = phone.replace(/\D/g, '')

  let query = supabase
    .from('leads')
    .select('id')
    .eq('company_id', companyId)
    .eq('phone', normalized)
    .is('deleted_at', null)
    .limit(1)

  if (excludeId) {
    query = query.neq('id', excludeId)
  }

  const { data } = await query

  if (data && data.length > 0) {
    return { exists: true, leadId: data[0].id }
  }
  return { exists: false }
}

// ---------------------------------------------------------------------------
// getCompanySellers — list of users who can be assigned leads
// ---------------------------------------------------------------------------

export async function getCompanySellers(companyId: string): Promise<SellerOption[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, role')
    .eq('company_id', companyId)
    .eq('is_active', true)
    .in('role', ['seller', 'sdr', 'admin'])
    .order('full_name')

  if (error) return []
  return data as SellerOption[]
}
