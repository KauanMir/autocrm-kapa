'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/use-auth'
import type { Notification } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const FETCH_LIMIT = 20

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UseNotificationsReturn {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
}

// ---------------------------------------------------------------------------
// useNotifications
// ---------------------------------------------------------------------------

export function useNotifications(): UseNotificationsReturn {
  const { session } = useAuth()
  const userId = session?.userId ?? null
  const companyId = session?.companyId ?? null

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  // createBrowserClient returns a singleton — stable reference across renders
  const supabase = createClient()

  // ---------------------------------------------------------------------------
  // Initial data fetch
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!userId || !companyId) {
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)

    Promise.all([
      supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })
        .limit(FETCH_LIMIT),
      supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .eq('is_read', false),
    ]).then(([notifRes, countRes]) => {
      if (cancelled) return
      if (!notifRes.error) setNotifications((notifRes.data ?? []) as Notification[])
      if (!countRes.error) setUnreadCount(countRes.count ?? 0)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [userId, companyId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------------------
  // Realtime subscription
  // INSERT  → prepend to list + increment badge + toast
  // UPDATE  → patch list in-place + re-fetch count (handles markAllAsRead bulk)
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!userId || !companyId) return

    const refreshCount = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .eq('is_read', false)
      setUnreadCount(count ?? 0)
    }

    const channel = supabase
      .channel(`notifications:user:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const incoming = payload.new as Notification
          setNotifications((prev) => [incoming, ...prev].slice(0, FETCH_LIMIT))
          setUnreadCount((prev) => prev + 1)
          toast.info(incoming.title, {
            description: incoming.body ?? undefined,
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new as Notification
          setNotifications((prev) =>
            prev.map((n) => (n.id === updated.id ? updated : n))
          )
          // Re-fetch from DB to stay accurate after bulk markAllAsRead
          void refreshCount()
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [userId, companyId]) // eslint-disable-line react-hooks/exhaustive-deps

  return { notifications, unreadCount, isLoading }
}
