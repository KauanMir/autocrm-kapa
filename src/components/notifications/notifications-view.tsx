'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import { Bell, CheckCheck, ChevronLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/use-auth'
import { markAsRead, markAllAsRead } from '@/actions/notifications'
import { NotificationItem } from './notification-item'
import type { Notification } from '@/types'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type FilterType = 'all' | 'unread' | 'read'

const PAGE_SIZE = 25

const FILTER_TABS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'unread', label: 'Não lidas' },
  { value: 'read', label: 'Lidas' },
]

const EMPTY_MESSAGES: Record<FilterType, { title: string; description: string }> = {
  all:    { title: 'Sem notificações', description: 'Tudo limpo por aqui.' },
  unread: { title: 'Nenhuma pendente', description: 'Você está em dia com tudo.' },
  read:   { title: 'Nenhuma lida', description: 'Suas notificações lidas aparecem aqui.' },
}

// ---------------------------------------------------------------------------
// NotificationsView
// ---------------------------------------------------------------------------

export function NotificationsView() {
  const { session } = useAuth()
  const userId = session?.userId ?? null
  const companyId = session?.companyId ?? null

  const [filter, setFilter] = useState<FilterType>('all')
  const [page, setPage] = useState(1)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  // createBrowserClient is a singleton — stable across renders
  const supabase = createClient()

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const loadData = useCallback(
    async (currentFilter: FilterType, currentPage: number) => {
      if (!userId || !companyId) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)

      const offset = (currentPage - 1) * PAGE_SIZE

      let query = supabase
        .from('notifications')
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1)

      if (currentFilter === 'unread') query = query.eq('is_read', false)
      if (currentFilter === 'read') query = query.eq('is_read', true)

      const { data, count, error } = await query

      if (!error) {
        setNotifications((data ?? []) as Notification[])
        setTotal(count ?? 0)
      }

      setIsLoading(false)
    },
    [userId, companyId] // eslint-disable-line react-hooks/exhaustive-deps
  )

  useEffect(() => {
    loadData(filter, page)
  }, [filter, page, loadData])

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  function handleFilterChange(next: FilterType) {
    setFilter(next)
    setPage(1)
  }

  function handleMarkAsRead(id: string) {
    startTransition(async () => {
      const result = await markAsRead(id)
      if (result.success) {
        if (filter === 'unread') {
          setNotifications((prev) => prev.filter((n) => n.id !== id))
          setTotal((prev) => Math.max(0, prev - 1))
        } else {
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n
            )
          )
        }
      }
    })
  }

  function handleMarkAllAsRead() {
    startTransition(async () => {
      const result = await markAllAsRead()
      if (result.success && result.data.updated > 0) {
        toast.success(
          result.data.updated === 1
            ? '1 notificação marcada como lida'
            : `${result.data.updated} notificações marcadas como lidas`
        )
        await loadData(filter, page)
      }
    })
  }

  // ---------------------------------------------------------------------------
  // Derived
  // ---------------------------------------------------------------------------

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const hasUnread = filter !== 'read' && notifications.some((n) => !n.is_read)

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Notificações</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Central de atividades e alertas
          </p>
        </div>

        {hasUnread && (
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={handleMarkAllAsRead}
            className="gap-2"
          >
            <CheckCheck className="h-4 w-4" />
            Marcar todas como lidas
          </Button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 border-b">
        {FILTER_TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => handleFilterChange(value)}
            className={cn(
              '-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors',
              filter === value
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content card */}
      <div className="rounded-xl border bg-card">
        {isLoading ? (
          <LoadingState />
        ) : notifications.length === 0 ? (
          <EmptyState filter={filter} />
        ) : (
          <>
            <div className="divide-y">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <>
                <Separator />
                <div className="flex items-center justify-between px-4 py-3">
                  <p className="text-sm text-muted-foreground">
                    {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} de {total}
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="sr-only">Anterior</span>
                    </Button>
                    <span className="min-w-[56px] text-center text-sm">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span className="sr-only">Próxima</span>
                    </Button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function LoadingState() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  )
}

function EmptyState({ filter }: { filter: FilterType }) {
  const { title, description } = EMPTY_MESSAGES[filter]
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <Bell className="h-10 w-10 text-muted-foreground/30" />
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-xs text-muted-foreground/60">{description}</p>
      </div>
    </div>
  )
}
