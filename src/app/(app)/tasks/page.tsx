import { Suspense } from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CheckSquare } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getTasks, getTaskMetrics } from '@/queries/tasks'
import { getCompanySellers } from '@/queries/leads'
import { TaskDashboard } from '@/components/tasks/task-dashboard'
import { TaskFilters } from '@/components/tasks/task-filters'
import { TaskTable } from '@/components/tasks/task-table'
import { TaskFormDialog } from '@/components/tasks/task-form-dialog'
import { Pagination } from '@/components/shared/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'
import type { TaskStatus, TaskPriority } from '@/types'

export const metadata: Metadata = { title: 'Tarefas' }

interface TasksSearchParams {
  q?: string
  status?: string
  priority?: string
  page?: string
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<TasksSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Tarefas" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined

  if (!companyId) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Tarefas</h1>
        <EmptyState
          title="Empresa não configurada"
          description="Seu usuário não está associado a uma empresa."
        />
      </div>
    )
  }

  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)

  const [tasksPage, metrics, sellers] = await Promise.all([
    getTasks({
      companyId,
      q: params.q,
      status: params.status as TaskStatus | undefined,
      priority: params.priority as TaskPriority | undefined,
      page,
    }).catch(() => ({ tasks: [], total: 0, page: 1, pageSize: 25, totalPages: 0 })),
    getTaskMetrics(companyId).catch(() => ({ pending: 0, today: 0, overdue: 0, completed: 0 })),
    getCompanySellers(companyId).catch(() => []),
  ])

  const hasFilters = !!(params.q || params.status || params.priority)

  const overdueCount = metrics.overdue
  const todayCount = metrics.today

  const subMessage =
    overdueCount > 0
      ? `Você possui ${overdueCount} cliente${overdueCount !== 1 ? 's' : ''} aguardando retorno imediato. Comece por eles.`
      : todayCount > 0
      ? `${todayCount} tarefa${todayCount !== 1 ? 's' : ''} vence${todayCount === 1 ? '' : 'm'} hoje — não deixe passar.`
      : tasksPage.total > 0
      ? `${tasksPage.total} tarefa${tasksPage.total !== 1 ? 's' : ''} na fila. Tudo sob controle.`
      : null

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="font-black"
            style={{
              fontSize: 22,
              color: 'var(--lux-t-900)',
              fontFamily: 'Archivo, sans-serif',
              letterSpacing: '-.01em',
            }}
          >
            Pendências
          </h1>
          {subMessage && (
            <p className="mt-0.5 text-sm" style={{ color: overdueCount > 0 ? 'var(--lux-red)' : 'var(--lux-t-500)', fontWeight: overdueCount > 0 ? 600 : 400 }}>
              {subMessage}
            </p>
          )}
        </div>
        <TaskFormDialog sellers={sellers} />
      </div>

      {/* Metrics */}
      <TaskDashboard metrics={metrics} />

      {/* Filters */}
      <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
        <TaskFilters />
      </Suspense>

      {/* Results */}
      {tasksPage.tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title={hasFilters ? 'Nenhuma tarefa encontrada' : 'Nenhuma tarefa cadastrada'}
          description={
            hasFilters
              ? 'Tente ajustar os filtros de busca.'
              : 'Crie a primeira tarefa da sua empresa.'
          }
        />
      ) : (
        <>
          <TaskTable tasks={tasksPage.tasks} />

          <Suspense>
            <Pagination
              total={tasksPage.total}
              page={tasksPage.page}
              pageSize={tasksPage.pageSize}
              totalPages={tasksPage.totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  )
}
