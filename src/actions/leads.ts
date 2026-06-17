'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'
import {
  CreateLeadSchema,
  UpdateLeadSchema,
  AssignLeadSchema,
  AddLeadNoteSchema,
  LoseLeadSchema,
  ChangeLeadStatusSchema,
} from '@/lib/validations/leads'
import { ROUTES } from '@/constants/routes'
import { mapSupabaseError } from '@/lib/utils'
import type { ActionResult } from '@/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '')
}

function computeQualityScore(data: Record<string, unknown>): number {
  let score = 0
  if (data.email) score += 1
  if (data.phone_secondary) score += 1
  if (data.interest_vehicle) score += 2
  if (data.payment_method) score += 1
  if (data.budget) score += 2
  if (data.urgency === 'alta') score += 2
  else if (data.urgency === 'media') score += 1
  if (data.has_trade_in) score += 1
  return Math.min(score, 10)
}

async function getAuthContext() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) return null

  return {
    supabase,
    userId: user.id,
    companyId: (user.app_metadata?.company_id as string) ?? null,
    role: (user.app_metadata?.role as string) ?? 'seller',
  }
}

// lead_activities has no INSERT grant/policy for authenticated users by design —
// inserts must go through service_role to bypass the restriction.
async function insertActivity(
  payload: Database['public']['Tables']['lead_activities']['Insert']
): Promise<void> {
  const admin = createAdminClient()
  const { error } = await admin.from('lead_activities').insert(payload)
  if (error) {
    console.error('[insertActivity] ERROR:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
      type: payload.type,
      lead_id: payload.lead_id,
    })
  }
}

// ---------------------------------------------------------------------------
// createLead
// ---------------------------------------------------------------------------

export async function createLead(
  rawData: z.infer<typeof CreateLeadSchema>
): Promise<ActionResult<{ id: string }>> {
  try {
    // ── Step 1: Zod validation ───────────────────────────────────────────
    console.log('[createLead] STEP 1 — Zod safeParse')
    const validated = CreateLeadSchema.safeParse(rawData)
    if (!validated.success) {
      console.error('[createLead] Zod errors:', JSON.stringify(validated.error.errors))
      return { success: false, error: 'Dados inválidos. Verifique o formulário.' }
    }
    console.log('[createLead] Zod OK — name:', validated.data.name)

    // ── Step 2: Auth context ─────────────────────────────────────────────
    console.log('[createLead] STEP 2 — getAuthContext')
    const ctx = await getAuthContext()
    if (!ctx) {
      console.error('[createLead] Auth context null — session expired or missing')
      return { success: false, error: 'Sessão expirada.' }
    }
    if (!ctx.companyId) {
      console.error('[createLead] companyId missing for userId:', ctx.userId)
      return { success: false, error: 'Empresa não configurada.' }
    }
    console.log('[createLead] Auth OK — userId:', ctx.userId, 'companyId:', ctx.companyId, 'role:', ctx.role)

    const { supabase, userId, companyId, role } = ctx
    const data = validated.data
    const phone = normalizePhone(data.phone)

    // ── Step 3: Duplicate phone check ────────────────────────────────────
    console.log('[createLead] STEP 3 — duplicate phone check:', phone)
    const { data: existing, error: dupError } = await supabase
      .from('leads')
      .select('id')
      .eq('company_id', companyId)
      .eq('phone', phone)
      .is('deleted_at', null)
      .limit(1)

    if (dupError) {
      console.error('[createLead] dup check error:', { code: dupError.code, message: dupError.message })
    }

    if (existing && existing.length > 0) {
      console.log('[createLead] Duplicate found:', existing[0].id)
      return {
        success: false,
        error: `Já existe um lead cadastrado com o telefone ${data.phone}. Verifique o cadastro existente.`,
      }
    }

    const qualityScore = computeQualityScore(data as Record<string, unknown>)

    // Sellers can only see leads assigned to them (RLS).
    // Auto-assign to the creator when no assignee is set, so the detail page loads correctly.
    const assignedTo =
      role === 'seller' && !data.assigned_to ? userId : data.assigned_to || null

    // ── Step 4: INSERT lead ──────────────────────────────────────────────
    console.log('[createLead] STEP 4 — INSERT leads, assignedTo:', assignedTo)
    const { data: lead, error } = await supabase
      .from('leads')
      .insert({
        company_id: companyId,
        created_by: userId,
        name: data.name,
        phone,
        phone_secondary: data.phone_secondary ? normalizePhone(data.phone_secondary) : null,
        email: data.email || null,
        cpf: data.cpf ? data.cpf.replace(/\D/g, '') : null,
        interest_vehicle: data.interest_vehicle || null,
        interest_year_from: data.interest_year_from || null,
        interest_year_to: data.interest_year_to || null,
        payment_method: data.payment_method || null,
        has_trade_in: data.has_trade_in ?? null,
        trade_in_vehicle: data.trade_in_vehicle || null,
        trade_in_estimated_value: data.trade_in_estimated_value || null,
        budget: data.budget || null,
        urgency: data.urgency || null,
        origin: data.origin || null,
        origin_detail: data.origin_detail || null,
        notes: data.notes || null,
        assigned_to: assignedTo,
        quality_score: qualityScore,
        status: 'novo',
      })
      .select('id')
      .single()

    if (error) {
      console.error('[createLead] INSERT error:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      })
      return { success: false, error: mapSupabaseError(error.code) }
    }

    console.log('[createLead] INSERT OK — lead.id:', lead.id)

    // ── Step 5: Log creation activity (fire-and-forget) ──────────────────
    console.log('[createLead] STEP 5 — lead_activities insert')
    await insertActivity({
      lead_id: lead.id,
      company_id: companyId,
      user_id: userId,
      type: 'lead_created',
      title: 'Lead criado',
      metadata: { origin: data.origin ?? null },
    })

    // ── Step 6: Cache invalidation ────────────────────────────────────────
    console.log('[createLead] STEP 6 — revalidatePath')
    revalidatePath(ROUTES.LEADS)

    console.log('[createLead] SUCCESS — returning id:', lead.id)
    return { success: true, data: { id: lead.id } }
  } catch (err) {
    console.error('[createLead] UNCAUGHT ERROR:', err)
    return { success: false, error: 'Ocorreu um erro inesperado. Tente novamente.' }
  }
}

// ---------------------------------------------------------------------------
// updateLead
// ---------------------------------------------------------------------------

export async function updateLead(
  id: string,
  rawData: z.infer<typeof UpdateLeadSchema>
): Promise<ActionResult> {
  const validated = UpdateLeadSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthContext()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const data = validated.data

  // Build strongly-typed update object
  const update: Database['public']['Tables']['leads']['Update'] = {
    ...data,
    ...(data.phone !== undefined && { phone: normalizePhone(data.phone) }),
    ...(data.phone_secondary !== undefined && { phone_secondary: data.phone_secondary ? normalizePhone(data.phone_secondary) : null }),
    ...(data.cpf !== undefined && { cpf: data.cpf ? data.cpf.replace(/\D/g, '') : null }),
  }

  // Recompute quality score from current + new data
  const { data: current } = await supabase
    .from('leads')
    .select('*')
    .eq('id', id)
    .single()

  if (current) {
    update.quality_score = computeQualityScore({ ...current, ...update } as Record<string, unknown>)
  }

  const { error } = await supabase
    .from('leads')
    .update(update)
    .eq('id', id)
    .eq('company_id', companyId!)
    .is('deleted_at', null)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(`/leads/${id}`)
  revalidatePath(ROUTES.LEADS)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// assignLead — transfer responsible (RN-LEAD-003, RN-LEAD-005)
// ---------------------------------------------------------------------------

export async function assignLead(
  rawData: z.infer<typeof AssignLeadSchema>
): Promise<ActionResult> {
  const validated = AssignLeadSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthContext()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { leadId, assignedTo } = validated.data

  const { error } = await supabase
    .from('leads')
    .update({ assigned_to: assignedTo })
    .eq('id', leadId)
    .eq('company_id', companyId!)
    .is('deleted_at', null)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  await insertActivity({
    lead_id: leadId,
    company_id: companyId,
    user_id: userId,
    type: 'assigned',
    title: assignedTo ? 'Responsável atualizado' : 'Responsável removido',
    metadata: { assigned_to: assignedTo, changed_by: userId },
  })

  revalidatePath(`/leads/${leadId}`)
  revalidatePath(ROUTES.LEADS)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// addLeadNote — add an observation to the timeline
// ---------------------------------------------------------------------------

export async function addLeadNote(
  rawData: z.infer<typeof AddLeadNoteSchema>
): Promise<ActionResult> {
  const validated = AddLeadNoteSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Observação inválida.' }
  }

  const ctx = await getAuthContext()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId, role } = ctx
  const { leadId, content } = validated.data

  console.log('[addLeadNote] STEP 1 — auth ok:', { userId, companyId, role, leadId })

  console.log('[addLeadNote] STEP 2 — INSERT lead_activities via admin client')
  const admin = createAdminClient()
  const { error } = await admin.from('lead_activities').insert({
    lead_id: leadId,
    company_id: companyId,
    user_id: userId,
    type: 'note_added',
    title: 'Observação adicionada',
    content,
  })

  if (error) {
    console.error('[addLeadNote] INSERT ERROR lead_activities:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    })
    return { success: false, error: mapSupabaseError(error.code) }
  }

  console.log('[addLeadNote] STEP 3 — INSERT ok, UPDATE leads.last_activity_at')
  const { error: updateError } = await supabase
    .from('leads')
    .update({
      last_activity_at: new Date().toISOString(),
      last_activity_type: 'note_added',
    })
    .eq('id', leadId)
    .eq('company_id', companyId!)

  if (updateError) {
    console.error('[addLeadNote] UPDATE ERROR leads:', {
      code: updateError.code,
      message: updateError.message,
      details: updateError.details,
      hint: updateError.hint,
    })
  }

  console.log('[addLeadNote] STEP 4 — revalidatePath')
  revalidatePath(`/leads/${leadId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// loseLead — mark lead as lost with reason (RN-LEAD-010)
// ---------------------------------------------------------------------------

export async function loseLead(
  rawData: z.infer<typeof LoseLeadSchema>
): Promise<ActionResult> {
  const validated = LoseLeadSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthContext()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { leadId, lostReason, lostReasonNotes } = validated.data

  const { error } = await supabase
    .from('leads')
    .update({
      status: 'perdido',
      lost_reason: lostReason,
      lost_reason_notes: lostReasonNotes || null,
      lost_at: new Date().toISOString(),
    })
    .eq('id', leadId)
    .eq('company_id', companyId!)
    .is('deleted_at', null)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  await insertActivity({
    lead_id: leadId,
    company_id: companyId,
    user_id: userId,
    type: 'status_changed',
    title: 'Lead marcado como perdido',
    content: lostReasonNotes || null,
    metadata: { reason: lostReason, previous_status: 'em_negociacao' },
  })

  revalidatePath(`/leads/${leadId}`)
  revalidatePath(ROUTES.LEADS)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// changeLeadStatus — quick status update (not for 'perdido' — use loseLead)
// ---------------------------------------------------------------------------

export async function changeLeadStatus(
  rawData: z.infer<typeof ChangeLeadStatusSchema>
): Promise<ActionResult> {
  const validated = ChangeLeadStatusSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Status inválido.' }
  }

  const ctx = await getAuthContext()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { leadId, status } = validated.data

  const { data: current } = await supabase
    .from('leads')
    .select('status')
    .eq('id', leadId)
    .single()

  const { error } = await supabase
    .from('leads')
    .update({ status })
    .eq('id', leadId)
    .eq('company_id', companyId!)
    .is('deleted_at', null)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  await insertActivity({
    lead_id: leadId,
    company_id: companyId,
    user_id: userId,
    type: 'status_changed',
    title: 'Status atualizado',
    metadata: { from: current?.status ?? null, to: status },
  })

  revalidatePath(`/leads/${leadId}`)
  revalidatePath(ROUTES.LEADS)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// deleteLead — soft delete (admin only, RN-LEAD-010)
// ---------------------------------------------------------------------------

export async function deleteLead(id: string): Promise<ActionResult> {
  const ctx = await getAuthContext()
  if (!ctx) {
    console.error('[deleteLead] Auth context null — sessão expirada')
    return { success: false, error: 'Sessão expirada.' }
  }

  const { supabase, userId, role, companyId } = ctx

  console.log('[deleteLead] STEP 1 — contexto auth:', { userId, role, companyId, leadId: id })

  if (!['admin', 'super_admin'].includes(role)) {
    console.error('[deleteLead] BLOQUEADO — check de role falhou:', { role, esperado: ['admin', 'super_admin'] })
    return { success: false, error: 'Você não tem permissão para excluir leads.' }
  }

  // Busca os dados do lead para diagnóstico
  const { data: leadData, error: fetchError } = await supabase
    .from('leads')
    .select('id, company_id, created_by, assigned_to, deleted_at')
    .eq('id', id)
    .single()

  console.log('[deleteLead] STEP 2 — lead encontrado:', leadData, '| fetchError:', fetchError)

  // Use service-role client to bypass RLS: the role check above (via getUser())
  // is the authoritative gate. JWT claims can be stale after a role update,
  // causing auth_is_admin() in PostgreSQL to return false even when the user
  // is genuinely admin per the Auth server.
  const adminClient = createAdminClient()
  const { error } = await adminClient
    .from('leads')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('company_id', companyId!)

  if (error) {
    console.error('[deleteLead] STEP 3 — UPDATE falhou:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
      leadId: id,
      companyId,
      role,
      userId,
      lead_created_by: leadData?.created_by ?? 'N/A',
      lead_assigned_to: leadData?.assigned_to ?? 'N/A',
    })
    return { success: false, error: mapSupabaseError(error.code) }
  }

  console.log('[deleteLead] STEP 3 — UPDATE OK, lead soft-deleted:', id)
  revalidatePath(ROUTES.LEADS)
  return { success: true, data: undefined }
}
