'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { UpdateProfileSchema } from '@/lib/validations/account'
import { UpdatePasswordSchema } from '@/lib/validations/auth'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'

// ---------------------------------------------------------------------------
// updateProfile — updates full_name and phone on the current user's profile
// ---------------------------------------------------------------------------

export async function updateProfile(
  raw: z.infer<typeof UpdateProfileSchema>
): Promise<ActionResult> {
  const validated = UpdateProfileSchema.safeParse(raw)
  if (!validated.success) {
    return { success: false, error: validated.error.errors[0]?.message ?? 'Dados inválidos.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return { success: false, error: 'Sessão expirada.' }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: validated.data.full_name,
      phone: validated.data.phone,
    })
    .eq('id', user.id)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_ACCOUNT)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// changePassword — updates password for the authenticated user
// Does NOT redirect — returns ActionResult so the UI can show a toast.
// ---------------------------------------------------------------------------

export async function changePassword(
  raw: z.infer<typeof UpdatePasswordSchema>
): Promise<ActionResult> {
  const validated = UpdatePasswordSchema.safeParse(raw)
  if (!validated.success) {
    return { success: false, error: validated.error.errors[0]?.message ?? 'Dados inválidos.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: validated.data.password,
  })

  if (error) {
    if (error.message?.includes('same password')) {
      return { success: false, error: 'A nova senha não pode ser igual à senha atual.' }
    }
    return { success: false, error: 'Não foi possível alterar a senha. Tente novamente.' }
  }

  return { success: true, data: undefined }
}
