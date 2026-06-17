'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import {
  LoginSchema,
  ResetPasswordSchema,
  UpdatePasswordSchema,
} from '@/lib/validations/auth'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'

// ---------------------------------------------------------------------------
// signIn — email + password login
// ---------------------------------------------------------------------------

export async function signIn(
  data: z.infer<typeof LoginSchema>
): Promise<ActionResult> {
  const validated = LoginSchema.safeParse(data)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos. Verifique o formulário.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    switch (error.message) {
      case 'Invalid login credentials':
        return { success: false, error: 'E-mail ou senha incorretos.' }
      case 'Email not confirmed':
        return {
          success: false,
          error: 'E-mail não confirmado. Verifique sua caixa de entrada.',
        }
      default:
        return { success: false, error: 'Erro ao fazer login. Tente novamente.' }
    }
  }

  revalidatePath('/', 'layout')
  redirect(ROUTES.DASHBOARD)
}

// ---------------------------------------------------------------------------
// signOut — clears session and redirects to login
// ---------------------------------------------------------------------------

export async function signOut(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect(ROUTES.LOGIN)
}

// ---------------------------------------------------------------------------
// resetPassword — sends recovery email
// ---------------------------------------------------------------------------

export async function resetPassword(
  data: z.infer<typeof ResetPasswordSchema>
): Promise<ActionResult> {
  const validated = ResetPasswordSchema.safeParse(data)
  if (!validated.success) {
    return { success: false, error: 'E-mail inválido.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(
    validated.data.email,
    {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}${ROUTES.UPDATE_PASSWORD}`,
    }
  )

  if (error) {
    return {
      success: false,
      error: 'Não foi possível enviar o e-mail. Tente novamente.',
    }
  }

  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// updatePassword — sets new password after recovery flow
// ---------------------------------------------------------------------------

export async function updatePassword(
  data: z.infer<typeof UpdatePasswordSchema>
): Promise<ActionResult> {
  const validated = UpdatePasswordSchema.safeParse(data)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: validated.data.password,
  })

  if (error) {
    return { success: false, error: 'Não foi possível atualizar a senha.' }
  }

  redirect(ROUTES.LOGIN)
}

// ---------------------------------------------------------------------------
// getSession — returns current session (for server components)
// ---------------------------------------------------------------------------

export async function getSession() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) return null

  return user
}
