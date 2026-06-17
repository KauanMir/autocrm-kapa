import { createClient } from '@/lib/supabase/server'
import { DEFAULT_NOTIFICATION_SETTINGS, type NotificationSettings } from '@/types'

export async function getNotificationSettings(
  userId: string
): Promise<NotificationSettings> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('profiles')
    .select('notification_settings')
    .eq('id', userId)
    .single()

  const raw = (data?.notification_settings ?? {}) as Partial<NotificationSettings>

  // Merge with defaults to handle legacy empty {} records
  return { ...DEFAULT_NOTIFICATION_SETTINGS, ...raw }
}
