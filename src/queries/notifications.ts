import { createClient } from '@/lib/supabase/server'
import type { Notification } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DEFAULT_LIMIT = 20

// ---------------------------------------------------------------------------
// getNotifications — list of notifications for a user
// ---------------------------------------------------------------------------

interface GetNotificationsOptions {
  userId: string
  companyId: string
  unreadOnly?: boolean
  limit?: number
}

export interface NotificationsPage {
  notifications: Notification[]
  total: number
}

export async function getNotifications(
  options: GetNotificationsOptions
): Promise<NotificationsPage> {
  const { userId, companyId, unreadOnly = false, limit = DEFAULT_LIMIT } = options

  const supabase = await createClient()

  let query = supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (unreadOnly) {
    query = query.eq('is_read', false)
  }

  const { data, error, count } = await query

  if (error) throw error

  return {
    notifications: (data ?? []) as Notification[],
    total: count ?? 0,
  }
}

// ---------------------------------------------------------------------------
// getUnreadCount — badge counter for the notification bell
// ---------------------------------------------------------------------------

export async function getUnreadCount(
  userId: string,
  companyId: string
): Promise<number> {
  const supabase = await createClient()

  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('company_id', companyId)
    .eq('is_read', false)

  if (error) return 0
  return count ?? 0
}
