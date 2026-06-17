'use client'

import Link from 'next/link'
import { Clock, User, Link2 } from 'lucide-react'

import { TaskStatusBadge } from './task-status-badge'
import { TaskPriorityBadge } from './task-priority-badge'
import { CompleteTaskDialog } from './complete-task-dialog'
import { RescheduleTaskDialog } from './reschedule-task-dialog'
import { formatTaskDueDate, isOverdue } from '@/lib/utils'
import type { TaskWithRelations } from '@/types/tasks'

interface TaskCardProps {
  task: TaskWithRelations
  showLead?: boolean
}

export function TaskCard({ task, showLead = true }: TaskCardProps) {
  const overdue = isOverdue(task.due_date, task.status)
  const isActive = task.status !== 'concluida' && task.status !== 'cancelada'

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/tasks/${task.id}`} className="flex-1 hover:underline">
          <p className="text-sm font-medium leading-snug">{task.title}</p>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          <TaskPriorityBadge priority={task.priority} />
          <TaskStatusBadge status={task.status} />
        </div>
      </div>

      {task.description && (
        <p className="line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span
          className={`flex items-center gap-1 ${overdue ? 'font-medium text-destructive' : ''}`}
        >
          <Clock className="h-3 w-3" />
          {formatTaskDueDate(task.due_date, task.due_time)}
        </span>

        {task.assigned_profile && (
          <span className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {task.assigned_profile.full_name}
          </span>
        )}

        {showLead && task.lead && (
          <Link
            href={`/leads/${task.lead.id}`}
            className="flex items-center gap-1 hover:text-foreground"
          >
            <Link2 className="h-3 w-3" />
            {task.lead.name}
          </Link>
        )}
      </div>

      {isActive && (
        <div className="flex items-center gap-2 pt-1">
          <CompleteTaskDialog taskId={task.id} />
          <RescheduleTaskDialog
            taskId={task.id}
            currentDate={task.due_date}
            currentTime={task.due_time}
          />
        </div>
      )}
    </div>
  )
}
