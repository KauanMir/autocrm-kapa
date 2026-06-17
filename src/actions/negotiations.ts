'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import {
  CreateNegotiationSchema,
  UpdateNegotiationSchema,
  AddProposalSchema,
  CloseNegotiationSchema,
  LoseNegotiationSchema,
  RequestApprovalSchema,
  ApproveNegotiationSchema,
  RejectNegotiationSchema,
} from '@/lib/validations/negotiations'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'
import { searchLeadsForDealForm } from '@/queries/negotiations'

// ---------------------------------------------------------------------------
// Auth helper
// ---------------------------------------------------------------------------

async function getAuthCtx() {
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

// ---------------------------------------------------------------------------
// createNegotiation
// DB trigger: logs activity + moves lead to em_negociacao
// ---------------------------------------------------------------------------

export async function createNegotiation(
  rawData: z.infer<typeof CreateNegotiationSchema>
): Promise<ActionResult<{ id: string }>> {
  const validated = CreateNegotiationSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos. Verifique o formulário.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!ctx.companyId) return { success: false, error: 'Empresa não configurada.' }

  const { supabase, userId, companyId } = ctx
  const data = validated.data

  const { data: deal, error } = await supabase
    .from('negotiations')
    .insert({
      company_id: companyId,
      lead_id: data.lead_id,
      seller_id: data.seller_id,
      created_by: userId,
      visit_id: data.visit_id ?? null,
      vehicle: data.vehicle,
      vehicle_year: data.vehicle_year ?? null,
      vehicle_color: data.vehicle_color ?? null,
      vehicle_plate: data.vehicle_plate ?? null,
      list_price: data.list_price ?? null,
      proposed_price: data.proposed_price,
      payment_method: data.payment_method,
      installments: data.installments ?? null,
      down_payment: data.down_payment ?? null,
      trade_in_vehicle: data.trade_in_vehicle ?? null,
      trade_in_value: data.trade_in_value ?? null,
      extras_included: data.extras_included ?? null,
      status: 'aberta',
    })
    .select('id')
    .single()

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/leads/${data.lead_id}`)
  return { success: true, data: { id: deal.id } }
}

// ---------------------------------------------------------------------------
// updateNegotiation
// ---------------------------------------------------------------------------

export async function updateNegotiation(
  id: string,
  rawData: z.infer<typeof UpdateNegotiationSchema>
): Promise<ActionResult> {
  const validated = UpdateNegotiationSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx

  const { error } = await supabase
    .from('negotiations')
    .update(validated.data)
    .eq('id', id)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/negotiations/${id}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// addProposal
// ---------------------------------------------------------------------------

export async function addProposal(
  rawData: z.infer<typeof AddProposalSchema>
): Promise<ActionResult<{ id: string }>> {
  const validated = AddProposalSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const data = validated.data

  const { data: proposal, error } = await supabase
    .from('negotiation_proposals')
    .insert({
      company_id: companyId!,
      negotiation_id: data.negotiation_id,
      proposed_by: userId,
      direction: data.direction,
      price: data.price,
      payment_method: data.payment_method ?? null,
      down_payment: data.down_payment ?? null,
      installments: data.installments ?? null,
      extras: data.extras ?? null,
      notes: data.notes ?? null,
    })
    .select('id')
    .single()

  if (error) {
    return { success: false, error: mapSupabaseError((error as { code?: string }).code) }
  }

  // Update negotiation proposed_price to latest proposal
  await supabase
    .from('negotiations')
    .update({ proposed_price: data.price })
    .eq('id', data.negotiation_id)
    .eq('company_id', companyId!)

  revalidatePath(`/negotiations/${data.negotiation_id}`)
  revalidatePath(ROUTES.NEGOTIATIONS)
  return { success: true, data: { id: proposal.id } }
}

// ---------------------------------------------------------------------------
// requestApproval
// DB trigger: notifies admin
// ---------------------------------------------------------------------------

export async function requestApproval(
  rawData: z.infer<typeof RequestApprovalSchema>
): Promise<ActionResult> {
  const validated = RequestApprovalSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const { negotiationId } = validated.data

  const { error } = await supabase
    .from('negotiations')
    .update({
      status: 'aguardando_aprovacao',
      approval_requested_at: new Date().toISOString(),
    })
    .eq('id', negotiationId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/negotiations/${negotiationId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// approveNegotiation — admin only
// ---------------------------------------------------------------------------

export async function approveNegotiation(
  rawData: z.infer<typeof ApproveNegotiationSchema>
): Promise<ActionResult> {
  const validated = ApproveNegotiationSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!['admin', 'super_admin'].includes(ctx.role)) {
    return { success: false, error: 'Sem permissão para aprovação.' }
  }

  const { supabase, userId, companyId } = ctx
  const { negotiationId, approval_notes } = validated.data

  const { error } = await supabase
    .from('negotiations')
    .update({
      status: 'aprovada',
      approved_by: userId,
      approved_at: new Date().toISOString(),
      approval_notes: approval_notes ?? null,
    })
    .eq('id', negotiationId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/negotiations/${negotiationId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// rejectNegotiation — admin only
// ---------------------------------------------------------------------------

export async function rejectNegotiation(
  rawData: z.infer<typeof RejectNegotiationSchema>
): Promise<ActionResult> {
  const validated = RejectNegotiationSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!['admin', 'super_admin'].includes(ctx.role)) {
    return { success: false, error: 'Sem permissão para rejeição.' }
  }

  const { supabase, companyId } = ctx
  const { negotiationId, approval_notes } = validated.data

  const { error } = await supabase
    .from('negotiations')
    .update({ status: 'recusada', approval_notes: approval_notes ?? null })
    .eq('id', negotiationId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/negotiations/${negotiationId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// closeNegotiation
// DB trigger: auto-creates sale, logs activity, updates lead to convertido
// ---------------------------------------------------------------------------

export async function closeNegotiation(
  rawData: z.infer<typeof CloseNegotiationSchema>
): Promise<ActionResult> {
  const validated = CloseNegotiationSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const { negotiationId, final_price } = validated.data
  const now = new Date().toISOString()

  const { data: deal } = await supabase
    .from('negotiations')
    .select('lead_id')
    .eq('id', negotiationId)
    .single()

  const { error } = await supabase
    .from('negotiations')
    .update({ status: 'fechada', final_price, closed_at: now })
    .eq('id', negotiationId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  if (deal?.lead_id) {
    revalidatePath(`/leads/${deal.lead_id}`)
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/negotiations/${negotiationId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// loseNegotiation
// DB trigger: logs activity
// ---------------------------------------------------------------------------

export async function loseNegotiation(
  rawData: z.infer<typeof LoseNegotiationSchema>
): Promise<ActionResult> {
  const validated = LoseNegotiationSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const { negotiationId, lost_reason, lost_reason_notes } = validated.data

  const { data: deal } = await supabase
    .from('negotiations')
    .select('lead_id')
    .eq('id', negotiationId)
    .single()

  const { error } = await supabase
    .from('negotiations')
    .update({
      status: 'perdida',
      lost_reason,
      lost_reason_notes: lost_reason_notes ?? null,
      lost_at: new Date().toISOString(),
    })
    .eq('id', negotiationId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  if (deal?.lead_id) {
    revalidatePath(`/leads/${deal.lead_id}`)
  }

  revalidatePath(ROUTES.NEGOTIATIONS)
  revalidatePath(`/negotiations/${negotiationId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// searchLeadsForDealFormAction — server action wrapper
// ---------------------------------------------------------------------------

export async function searchLeadsForDealFormAction(
  q: string
): Promise<Array<{ id: string; name: string; phone: string }>> {
  const ctx = await getAuthCtx()
  if (!ctx?.companyId) return []
  return searchLeadsForDealForm(q, ctx.companyId)
}
