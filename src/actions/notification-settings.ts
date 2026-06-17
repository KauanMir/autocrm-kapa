'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/supabase/server'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult, NotificationSettings } from '@/types'

export async function updateNotificationSettings(
  settings: NotificationSettings
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return { success: false, error: 'Sessão expirada.' }

  const { error } = await supabase
    .from('profiles')
    .update({ notification_settings: settings as unknown as Record<string, boolean> })
    .eq('id', user.id)

  if (error) return { success: false, error: mapSupabaseError(error.code) }

  revalidatePath(ROUTES.SETTINGS_NOTIFICATIONS)
  return { success: true, data: undefined }
}
