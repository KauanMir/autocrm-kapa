'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { CreateStageSchema, UpdateStageSchema } from '@/lib/validations/pipeline-settings'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'

// ---------------------------------------------------------------------------
// Auth helper — admin-only operations
// ---------------------------------------------------------------------------

async function getAdminCtx() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) return null

  const role = (user.app_metadata?.role as string) ?? 'seller'
  const companyId = (user.app_metadata?.company_id as string) ?? null

  if (!companyId || (role !== 'admin' && role !== 'super_admin')) return null

  return { supabase, companyId }
}

// ---------------------------------------------------------------------------
// createStage — inserts a new pipeline stage
// ---------------------------------------------------------------------------

export async function createStage(
  raw: z.infer<typeof CreateStageSchema>
): Promise<ActionResult> {
  const validated = CreateStageSchema.safeParse(raw)
  if (!validated.success) {
    return { success: false, error: validated.error.errors[0]?.message ?? 'Dados inválidos.' }
  }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  const { error } = await supabase.from('pipeline_stages').insert({
    company_id: companyId,
    name: validated.data.name,
    description: validated.data.description,
    color: validated.data.color,
    position: validated.data.position,
  })

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_PIPELINE)
  revalidatePath(ROUTES.PIPELINE)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// updateStage — updates name, description, color and position
// ---------------------------------------------------------------------------

export async function updateStage(
  raw: z.infer<typeof UpdateStageSchema>
): Promise<ActionResult> {
  const validated = UpdateStageSchema.safeParse(raw)
  if (!validated.success) {
    return { success: false, error: validated.error.errors[0]?.message ?? 'Dados inválidos.' }
  }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx
  const { id, name, description, color, position } = validated.data

  const { error } = await supabase
    .from('pipeline_stages')
    .update({ name, description, color, position })
    .eq('id', id)
    .eq('company_id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_PIPELINE)
  revalidatePath(ROUTES.PIPELINE)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// deleteStage — deletes a stage (only if it has no leads)
// ---------------------------------------------------------------------------

export async function deleteStage(stageId: string): Promise<ActionResult> {
  if (!stageId) return { success: false, error: 'ID inválido.' }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  // Prevent deleting the last stage
  const { count: stageCount } = await supabase
    .from('pipeline_stages')
    .select('*', { count: 'exact', head: true })
    .eq('company_id', companyId)

  if (stageCount !== null && stageCount <= 1) {
    return { success: false, error: 'Não é possível excluir a única etapa do pipeline.' }
  }

  // Prevent deleting stages with active leads
  const { count: leadCount } = await supabase
    .from('leads')
    .select('*', { count: 'exact', head: true })
    .eq('current_stage_id', stageId)
    .is('deleted_at', null)

  if (leadCount && leadCount > 0) {
    return {
      success: false,
      error: `Esta etapa possui ${leadCount} lead(s) ativo(s). Mova-os para outra etapa antes de excluir.`,
    }
  }

  const { error } = await supabase
    .from('pipeline_stages')
    .delete()
    .eq('id', stageId)
    .eq('company_id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_PIPELINE)
  revalidatePath(ROUTES.PIPELINE)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// setDefaultEntry — sets a single stage as the default entry point
// ---------------------------------------------------------------------------

export async function setDefaultEntry(stageId: string): Promise<ActionResult> {
  if (!stageId) return { success: false, error: 'ID inválido.' }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  // Clear flag on all stages for this company
  await supabase
    .from('pipeline_stages')
    .update({ is_default_entry: false })
    .eq('company_id', companyId)

  // Set flag on target
  const { error } = await supabase
    .from('pipeline_stages')
    .update({ is_default_entry: true })
    .eq('id', stageId)
    .eq('company_id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_PIPELINE)
  revalidatePath(ROUTES.PIPELINE)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// setWonStage — marks a stage as the "won" (convertido) stage
// ---------------------------------------------------------------------------

export async function setWonStage(stageId: string): Promise<ActionResult> {
  if (!stageId) return { success: false, error: 'ID inválido.' }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  // Clear is_won on all stages first
  await supabase
    .from('pipeline_stages')
    .update({ is_won: false })
    .eq('company_id', companyId)

  // Set is_won=true and ensure is_lost=false on target (XOR constraint)
  const { error } = await supabase
    .from('pipeline_stages')
    .update({ is_won: true, is_lost: false })
    .eq('id', stageId)
    .eq('company_id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_PIPELINE)
  revalidatePath(ROUTES.PIPELINE)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// setLostStage — marks a stage as the "lost" (perdido) stage
// ---------------------------------------------------------------------------

export async function setLostStage(stageId: string): Promise<ActionResult> {
  if (!stageId) return { success: false, error: 'ID inválido.' }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  // Clear is_lost on all stages first
  await supabase
    .from('pipeline_stages')
    .update({ is_lost: false })
    .eq('company_id', companyId)

  // Set is_lost=true and ensure is_won=false on target (XOR constraint)
  const { error } = await supabase
    .from('pipeline_stages')
    .update({ is_lost: true, is_won: false })
    .eq('id', stageId)
    .eq('company_id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_PIPELINE)
  revalidatePath(ROUTES.PIPELINE)
  return { success: true, data: undefined }
}
