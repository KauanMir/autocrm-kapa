import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ChevronLeft,
  Calendar,
  Clock,
  User,
  Link2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getTask } from '@/queries/tasks'
import { getCompanySellers } from '@/queries/leads'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { TaskStatusBadge } from '@/components/tasks/task-status-badge'
import { TaskPriorityBadge } from '@/components/tasks/task-priority-badge'
import { CompleteTaskDialog } from '@/components/tasks/complete-task-dialog'
import { RescheduleTaskDialog } from '@/components/tasks/reschedule-task-dialog'
import { TaskFormDialog } from '@/components/tasks/task-form-dialog'
import { ROUTES } from '@/constants/routes'
import { formatDate, formatTaskDueDate, getInitials, isOverdue } from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const task = await getTask(id)
  return { title: task ? `${task.title} — Tarefa` : 'Tarefa' }
}

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const companyId = user.app_metadata?.company_id as string | undefined

  const [task, sellers] = await Promise.all([
    getTask(id),
    companyId ? getCompanySellers(companyId) : Promise.resolve([]),
  ])

  if (!task) notFound()

  const overdue = isOverdue(task.due_date, task.status)
  const isActive = task.status !== 'concluida' && task.status !== 'cancelada'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/tasks">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Tarefas
          </Link>
        </Button>
      </div>

      {/* Hero */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={task.status} />
              <TaskPriorityBadge priority={task.priority} />
            </div>
            <h1 className="text-xl font-semibold leading-tight">{task.title}</h1>
            {task.description && (
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {task.description}
              </p>
            )}
          </div>

          {isActive && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <CompleteTaskDialog taskId={task.id} />
              <RescheduleTaskDialog
                taskId={task.id}
                currentDate={task.due_date}
                currentTime={task.due_time}
              />
              <TaskFormDialog
                sellers={sellers}
                task={task}
                trigger={<Button variant="outline" size="sm">Editar</Button>}
              />
            </div>
          )}
        </div>
      </div>

      {/* Details grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <TaskStatusBadge status={task.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Prioridade</span>
              <TaskPriorityBadge priority={task.priority} />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Prazo
              </span>
              <span className={overdue ? 'font-medium text-destructive' : ''}>
                {formatTaskDueDate(task.due_date, task.due_time)}
              </span>
            </div>

            {task.completed_at && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Concluída em
                </span>
                <span>{formatDate(task.completed_at)}</span>
              </div>
            )}

            {task.cancelled_at && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Cancelada em
                </span>
                <span>{formatDate(task.cancelled_at)}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Criada em
              </span>
              <span>{formatDate(task.created_at)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Pessoas & Lead</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {task.assigned_profile && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  Responsável
                </p>
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={task.assigned_profile.avatar_url ?? undefined} />
                    <AvatarFallback className="text-[10px]">
                      {getInitials(task.assigned_profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span>{task.assigned_profile.full_name}</span>
                </div>
              </div>
            )}

            {task.lead && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Link2 className="h-3 w-3" />
                  Lead vinculado
                </p>
                <Link
                  href={`/leads/${task.lead.id}`}
                  className="font-medium hover:text-primary hover:underline"
                >
                  {task.lead.name}
                </Link>
                <p className="text-xs text-muted-foreground">{task.lead.phone}</p>
              </div>
            )}

            {task.created_profile && (
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">Criada por</p>
                <span>{task.created_profile.full_name}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {task.completion_notes && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Notas de Conclusão</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {task.completion_notes}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
