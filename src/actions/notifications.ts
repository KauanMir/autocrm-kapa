'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/supabase/server'
import { mapSupabaseError } from '@/lib/utils'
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
  }
}

// ---------------------------------------------------------------------------
// markAsRead — marks a single notification as read
// ---------------------------------------------------------------------------

export async function markAsRead(notificationId: string): Promise<ActionResult> {
  if (!notificationId) return { success: false, error: 'ID inválido.' }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId } = ctx
  const now = new Date().toISOString()

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: now })
    .eq('id', notificationId)
    .eq('user_id', userId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath('/notifications')
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// markAllAsRead — marks all unread notifications as read for the current user
// ---------------------------------------------------------------------------

export async function markAllAsRead(): Promise<ActionResult<{ updated: number }>> {
  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!ctx.companyId) return { success: false, error: 'Empresa não configurada.' }

  const { supabase, userId, companyId } = ctx
  const now = new Date().toISOString()

  const { error, count } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: now }, { count: 'exact' })
    .eq('user_id', userId)
    .eq('company_id', companyId)
    .eq('is_read', false)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath('/notifications')
  return { success: true, data: { updated: count ?? 0 } }
}
