'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { ConfirmDeliverySchema, CancelSaleSchema } from '@/lib/validations/sales'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'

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
// confirmDelivery
// Admin/super_admin: any sale; Seller: only own sales
// ---------------------------------------------------------------------------

export async function confirmDelivery(
  rawData: z.infer<typeof ConfirmDeliverySchema>
): Promise<ActionResult> {
  const validated = ConfirmDeliverySchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId, role } = ctx
  const { saleId, delivery_notes } = validated.data

  // Sellers can only confirm their own sales
  let checkQuery = supabase
    .from('sales')
    .select('id, seller_id, lead_id')
    .eq('id', saleId)
    .eq('company_id', companyId!)

  if (!['admin', 'super_admin'].includes(role)) {
    checkQuery = checkQuery.eq('seller_id', userId)
  }

  const { data: sale, error: fetchError } = await checkQuery.single()

  if (fetchError || !sale) {
    return { success: false, error: 'Venda não encontrada ou sem permissão.' }
  }

  const isAdminRole = ['admin', 'super_admin'].includes(role)
  let updateQuery = supabase
    .from('sales')
    .update({
      status: 'entregue',
      delivered_at: new Date().toISOString(),
      delivery_confirmed_by: userId,
      delivery_notes: delivery_notes ?? null,
    })
    .eq('id', saleId)
    .eq('company_id', companyId!)

  if (!isAdminRole) updateQuery = updateQuery.eq('seller_id', userId)

  const { error } = await updateQuery

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.SALES)
  revalidatePath(`/sales/${saleId}`)
  if (sale.lead_id) revalidatePath(`/leads/${sale.lead_id}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// cancelSale — admin/super_admin only
// ---------------------------------------------------------------------------

export async function cancelSale(
  rawData: z.infer<typeof CancelSaleSchema>
): Promise<ActionResult> {
  const validated = CancelSaleSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos. Informe o motivo.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!['admin', 'super_admin'].includes(ctx.role)) {
    return { success: false, error: 'Sem permissão para cancelar vendas.' }
  }

  const { supabase, userId, companyId } = ctx
  const { saleId, cancelled_reason } = validated.data

  const { data: sale, error: fetchError } = await supabase
    .from('sales')
    .select('id, lead_id')
    .eq('id', saleId)
    .eq('company_id', companyId!)
    .single()

  if (fetchError || !sale) {
    return { success: false, error: 'Venda não encontrada.' }
  }

  const { error } = await supabase
    .from('sales')
    .update({
      status: 'cancelada',
      cancelled_at: new Date().toISOString(),
      cancelled_reason,
      cancelled_by: userId,
    })
    .eq('id', saleId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.SALES)
  revalidatePath(`/sales/${saleId}`)
  if (sale.lead_id) revalidatePath(`/leads/${sale.lead_id}`)
  return { success: true, data: undefined }
}
