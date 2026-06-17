'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { InviteUserSchema, UpdateUserRoleSchema } from '@/lib/validations/users'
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
// inviteUser — creates auth user + profile via Supabase invite flow
// ---------------------------------------------------------------------------

export async function inviteUser(
  raw: z.infer<typeof InviteUserSchema>
): Promise<ActionResult> {
  const validated = InviteUserSchema.safeParse(raw)
  if (!validated.success) {
    const firstError = validated.error.errors[0]?.message ?? 'Dados inválidos.'
    return { success: false, error: firstError }
  }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { companyId } = ctx

  // Check user limit
  const supabase = await createClient()
  const { data: company } = await supabase
    .from('companies')
    .select('max_users')
    .eq('id', companyId)
    .single()

  const { count: activeCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('company_id', companyId)
    .eq('is_active', true)

  if (company && activeCount !== null && activeCount >= company.max_users) {
    return {
      success: false,
      error: `Limite de ${company.max_users} usuários atingido. Remova ou desative usuários antes de convidar novos.`,
    }
  }

  const adminClient = createAdminClient()

  const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
    validated.data.email,
    {
      data: {
        full_name: validated.data.full_name,
        company_id: companyId,
        role: validated.data.role,
      },
    }
  )

  if (inviteError || !invited.user) {
    if (inviteError?.message?.includes('already been registered')) {
      return { success: false, error: 'Este e-mail já está cadastrado no sistema.' }
    }
    return { success: false, error: inviteError?.message ?? 'Erro ao enviar convite.' }
  }

  // Set app_metadata so middleware can read role + company_id immediately
  await adminClient.auth.admin.updateUserById(invited.user.id, {
    app_metadata: {
      role: validated.data.role,
      company_id: companyId,
      is_active: true,
    },
  })

  revalidatePath(ROUTES.SETTINGS_USERS)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// updateUserRole — changes profile.role and auth app_metadata.role
// ---------------------------------------------------------------------------

export async function updateUserRole(
  raw: z.infer<typeof UpdateUserRoleSchema>
): Promise<ActionResult> {
  const validated = UpdateUserRoleSchema.safeParse(raw)
  if (!validated.success) {
    const firstError = validated.error.errors[0]?.message ?? 'Dados inválidos.'
    return { success: false, error: firstError }
  }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, userId: adminId, companyId } = ctx

  // Prevent admin from changing own role
  if (validated.data.userId === adminId) {
    return { success: false, error: 'Você não pode alterar o seu próprio perfil.' }
  }

  // Verify target belongs to same company and is not super_admin
  const { data: target } = await supabase
    .from('profiles')
    .select('id, role, company_id')
    .eq('id', validated.data.userId)
    .eq('company_id', companyId)
    .single()

  if (!target) {
    return { success: false, error: 'Usuário não encontrado.' }
  }

  if (target.role === 'super_admin') {
    return { success: false, error: 'Não é possível alterar o perfil de um Super Admin.' }
  }

  // Update profile
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ role: validated.data.role })
    .eq('id', validated.data.userId)
    .eq('company_id', companyId)

  if (profileError) return { success: false, error: mapSupabaseError(profileError.code) }

  // Update app_metadata so middleware picks up new role on next request
  const adminClient = createAdminClient()
  await adminClient.auth.admin.updateUserById(validated.data.userId, {
    app_metadata: {
      role: validated.data.role,
      company_id: companyId,
    },
  })

  revalidatePath(ROUTES.SETTINGS_USERS)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// toggleUserStatus — activates or deactivates a user
// ---------------------------------------------------------------------------

export async function toggleUserStatus(
  userId: string,
  isActive: boolean
): Promise<ActionResult> {
  if (!userId) return { success: false, error: 'ID de usuário inválido.' }

  const ctx = await getAdminCtx()
  if (!ctx) return { success: false, error: 'Sem permissão para esta operação.' }

  const { supabase, userId: adminId, companyId } = ctx

  if (userId === adminId) {
    return { success: false, error: 'Você não pode alterar o seu próprio status.' }
  }

  // Verify target belongs to same company and is not super_admin
  const { data: target } = await supabase
    .from('profiles')
    .select('id, role, company_id')
    .eq('id', userId)
    .eq('company_id', companyId)
    .single()

  if (!target) return { success: false, error: 'Usuário não encontrado.' }

  if (target.role === 'super_admin') {
    return { success: false, error: 'Não é possível alterar o status de um Super Admin.' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ is_active: isActive })
    .eq('id', userId)
    .eq('company_id', companyId)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  // Sync is_active to app_metadata so middleware enforces it immediately
  const adminClient = createAdminClient()
  await adminClient.auth.admin.updateUserById(userId, {
    app_metadata: { is_active: isActive },
  })

  revalidatePath(ROUTES.SETTINGS_USERS)
  return { success: true, data: undefined }
}
