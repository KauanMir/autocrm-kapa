'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import {
  UpdateCompanyInfoSchema,
  UpdateBusinessRulesSchema,
} from '@/lib/validations/settings'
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

  return { supabase, userId: user.id, companyId, role }
}

// ---------------------------------------------------------------------------
// updateCompanyInfo — updates contact / identification fields on companies
// ---------------------------------------------------------------------------

export async function updateCompanyInfo(
  raw: z.infer<typeof UpdateCompanyInfoSchema>
): Promise<ActionResult> {
  const validated = UpdateCompanyInfoSchema.safeParse(raw)
  if (!validated.success) {
    const firstError = validated.error.errors[0]?.message ?? 'Dados inválidos.'
    return { success: false, error: firstError }
  }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  const { error } = await supabase
    .from('companies')
    .update(validated.data)
    .eq('id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_COMPANY)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// updateBusinessRules — merges rule values into companies.settings JSONB
// Preserves existing keys not touched by this action (e.g. notifications{})
// ---------------------------------------------------------------------------

export async function updateBusinessRules(
  raw: z.infer<typeof UpdateBusinessRulesSchema>
): Promise<ActionResult> {
  const validated = UpdateBusinessRulesSchema.safeParse(raw)
  if (!validated.success) {
    const firstError = validated.error.errors[0]?.message ?? 'Dados inválidos.'
    return { success: false, error: firstError }
  }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, companyId } = ctx

  // Read current settings to avoid overwriting unrelated keys (e.g. notifications{})
  const { data: row, error: fetchError } = await supabase
    .from('companies')
    .select('settings')
    .eq('id', companyId)
    .single()

  if (fetchError || !row) {
    return { success: false, error: 'Empresa não encontrada.' }
  }

  const current = (row.settings as Record<string, unknown>) ?? {}
  const merged = {
    ...current,
    max_discount_percent: validated.data.max_discount_percent,
    require_approval_above: validated.data.require_approval_above,
    first_contact_hours: validated.data.first_contact_hours,
    inactive_lead_alert_days: validated.data.inactive_lead_alert_days,
  }

  const { error } = await supabase
    .from('companies')
    .update({ settings: merged })
    .eq('id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_COMPANY)
  return { success: true, data: undefined }
}
