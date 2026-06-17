'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import {
  CreateVisitSchema,
  UpdateVisitSchema,
  ConfirmVisitSchema,
  RecordVisitResultSchema,
  RescheduleVisitSchema,
  CancelVisitSchema,
} from '@/lib/validations/visits'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'
import { searchLeadsForVisitForm } from '@/queries/visits'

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
// createVisit
// ---------------------------------------------------------------------------

export async function createVisit(
  rawData: z.infer<typeof CreateVisitSchema>
): Promise<ActionResult<{ id: string }>> {
  const validated = CreateVisitSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos. Verifique o formulário.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!ctx.companyId) return { success: false, error: 'Empresa não configurada.' }

  const { supabase, userId, companyId } = ctx
  const data = validated.data

  const { data: visit, error } = await supabase
    .from('visits')
    .insert({
      company_id: companyId,
      lead_id: data.lead_id,
      seller_id: data.seller_id,
      scheduled_by: userId,
      scheduled_at: data.scheduled_at,
      duration_minutes: data.duration_minutes ?? 60,
      location: data.location ?? null,
      notes: data.notes ?? null,
      vehicles_to_show: data.vehicles_to_show ?? null,
      status: 'agendada',
    })
    .select('id')
    .single()

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  // Update lead last_activity_at
  await supabase
    .from('leads')
    .update({ last_activity_at: new Date().toISOString(), last_activity_type: 'visit_scheduled' })
    .eq('id', data.lead_id)

  revalidatePath(ROUTES.VISITS)
  revalidatePath(`/leads/${data.lead_id}`)
  return { success: true, data: { id: visit.id } }
}

// ---------------------------------------------------------------------------
// updateVisit
// ---------------------------------------------------------------------------

export async function updateVisit(
  id: string,
  rawData: z.infer<typeof UpdateVisitSchema>
): Promise<ActionResult> {
  const validated = UpdateVisitSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx

  const { error } = await supabase
    .from('visits')
    .update(validated.data)
    .eq('id', id)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.VISITS)
  revalidatePath(`/visits/${id}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// confirmVisit
// ---------------------------------------------------------------------------

export async function confirmVisit(
  rawData: z.infer<typeof ConfirmVisitSchema>
): Promise<ActionResult> {
  const validated = ConfirmVisitSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const { visitId, confirmationNotes } = validated.data

  const { error } = await supabase
    .from('visits')
    .update({ status: 'confirmada', confirmation_notes: confirmationNotes ?? null })
    .eq('id', visitId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.VISITS)
  revalidatePath(`/visits/${visitId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// recordVisitResult — marks as realizada or nao_compareceu
// DB triggers handle: auto-task on no-show + lead_activities logging
// ---------------------------------------------------------------------------

export async function recordVisitResult(
  rawData: z.infer<typeof RecordVisitResultSchema>
): Promise<ActionResult> {
  const validated = RecordVisitResultSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { visitId, outcome, resultNotes, noShowReason } = validated.data

  if (outcome === 'realizada' && (!resultNotes || resultNotes.trim().length < 20)) {
    return {
      success: false,
      error: 'Observações de resultado devem ter pelo menos 20 caracteres.',
    }
  }

  const now = new Date().toISOString()

  const updatePayload =
    outcome === 'realizada'
      ? {
          status: 'realizada' as const,
          result_notes: resultNotes!.trim(),
          result_recorded_at: now,
          result_recorded_by: userId,
        }
      : {
          status: 'nao_compareceu' as const,
          no_show_reason: noShowReason ?? null,
          result_recorded_at: now,
          result_recorded_by: userId,
        }

  // Fetch visit to get lead_id for revalidation
  const { data: visit } = await supabase
    .from('visits')
    .select('lead_id')
    .eq('id', visitId)
    .single()

  const { error } = await supabase
    .from('visits')
    .update(updatePayload)
    .eq('id', visitId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  if (visit?.lead_id) {
    await supabase
      .from('leads')
      .update({ last_activity_at: now, last_activity_type: 'visit_result' })
      .eq('id', visit.lead_id)
    revalidatePath(`/leads/${visit.lead_id}`)
  }

  revalidatePath(ROUTES.VISITS)
  revalidatePath(`/visits/${visitId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// rescheduleVisit — sets old visit to 'reagendada', creates new visit
// ---------------------------------------------------------------------------

export async function rescheduleVisit(
  rawData: z.infer<typeof RescheduleVisitSchema>
): Promise<ActionResult<{ newVisitId: string }>> {
  const validated = RescheduleVisitSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { visitId, scheduled_at, notes } = validated.data

  // Fetch old visit
  const { data: oldVisit, error: fetchErr } = await supabase
    .from('visits')
    .select('*')
    .eq('id', visitId)
    .eq('company_id', companyId!)
    .single()

  if (fetchErr || !oldVisit) {
    return { success: false, error: 'Visita não encontrada.' }
  }

  // Create new visit
  const { data: newVisit, error: createErr } = await supabase
    .from('visits')
    .insert({
      company_id: companyId!,
      lead_id: oldVisit.lead_id,
      seller_id: oldVisit.seller_id,
      scheduled_by: userId,
      scheduled_at,
      duration_minutes: oldVisit.duration_minutes,
      location: oldVisit.location,
      notes: notes ?? oldVisit.notes,
      vehicles_to_show: oldVisit.vehicles_to_show,
      status: 'agendada',
    })
    .select('id')
    .single()

  if (createErr || !newVisit) {
    return { success: false, error: mapSupabaseError(createErr?.code) }
  }

  // Update old visit: status = reagendada, rescheduled_to = new id
  await supabase
    .from('visits')
    .update({ status: 'reagendada', rescheduled_to: newVisit.id })
    .eq('id', visitId)

  if (oldVisit.lead_id) {
    revalidatePath(`/leads/${oldVisit.lead_id}`)
  }

  revalidatePath(ROUTES.VISITS)
  revalidatePath(`/visits/${visitId}`)
  revalidatePath(`/visits/${newVisit.id}`)
  return { success: true, data: { newVisitId: newVisit.id } }
}

// ---------------------------------------------------------------------------
// cancelVisit
// ---------------------------------------------------------------------------

export async function cancelVisit(
  rawData: z.infer<typeof CancelVisitSchema>
): Promise<ActionResult> {
  const validated = CancelVisitSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const { visitId, cancelledReason } = validated.data

  const { error } = await supabase
    .from('visits')
    .update({
      status: 'cancelada',
      cancelled_at: new Date().toISOString(),
      cancelled_reason: cancelledReason ?? null,
    })
    .eq('id', visitId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.VISITS)
  revalidatePath(`/visits/${visitId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// searchLeadsForVisitFormAction — server action wrapper for client-side search
// ---------------------------------------------------------------------------

export async function searchLeadsForVisitFormAction(
  q: string
): Promise<Array<{ id: string; name: string; phone: string }>> {
  const ctx = await getAuthCtx()
  if (!ctx?.companyId) return []
  return searchLeadsForVisitForm(q, ctx.companyId)
}
