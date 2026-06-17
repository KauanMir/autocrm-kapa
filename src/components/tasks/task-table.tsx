'use client'

import Link from 'next/link'
import { AlertTriangle, Calendar, ChevronRight, User } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CompleteTaskDialog } from './complete-task-dialog'
import { RescheduleTaskDialog } from './reschedule-task-dialog'
import { TaskCard } from './task-card'
import { formatTaskDueDate, getInitials, isOverdue, isDueToday } from '@/lib/utils'
import type { TaskWithRelations } from '@/types/tasks'

interface TaskTableProps {
  tasks: TaskWithRelations[]
}

const PRIORITY_COLOR: Record<string, string> = {
  alta: 'var(--lux-red)',
  media: 'var(--lux-amber)',
  baixa: 'var(--lux-t-400)',
}

const PRIORITY_LABEL: Record<string, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
}

const STATUS_LABEL: Record<string, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  cancelada: 'Cancelada',
  atrasada: 'Atrasada',
}

export function TaskTable({ tasks }: TaskTableProps) {
  return (
    <>
      {/* Desktop — card rows */}
      <div className="hidden flex-col gap-2 md:flex">
        {tasks.map((task) => {
          const overdue = isOverdue(task.due_date, task.status)
          const today = isDueToday(task.due_date)
          const isActive = task.status !== 'concluida' && task.status !== 'cancelada'
          const isDone = task.status === 'concluida' || task.status === 'cancelada'
          const prioColor = PRIORITY_COLOR[task.priority] ?? 'var(--lux-t-400)'

          return (
            <div
              key={task.id}
              className="rounded-xl border transition-all"
              style={{
                background: overdue && !isDone
                  ? 'linear-gradient(180deg, rgba(255,46,46,.13), rgba(255,46,46,.04)), var(--lux-card)'
                  : today && !isDone
                  ? 'linear-gradient(180deg, rgba(212,175,55,.08), rgba(212,175,55,.02)), var(--lux-card)'
                  : 'var(--lux-card)',
                borderColor: overdue && !isDone
                  ? 'var(--lux-red-line)'
                  : today && !isDone
                  ? 'var(--lux-gold-line)'
                  : 'var(--lux-border)',
                borderLeft: `4px solid ${overdue && !isDone ? 'var(--lux-red)' : today && !isDone ? 'var(--lux-gold-soft)' : prioColor}`,
                boxShadow: overdue && !isDone
                  ? '0 0 20px rgba(255,46,46,.20)'
                  : 'var(--lux-shadow-sm)',
                animation: overdue && !isDone ? 'kapa-red-scream 2.4s ease-in-out infinite' : 'none',
                opacity: isDone ? 0.55 : 1,
              }}
            >
              <div className="flex items-center gap-4 px-5 py-4">
                {/* Urgency icon */}
                {overdue && !isDone && (
                  <AlertTriangle
                    className="h-5 w-5 flex-shrink-0"
                    style={{ color: 'var(--lux-red)' }}
                  />
                )}

                {/* Title + description + lead */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="font-semibold leading-tight hover:underline"
                      style={{
                        color: overdue && !isDone ? 'var(--lux-t-900)' : 'var(--lux-t-900)',
                        fontSize: overdue && !isDone ? 15 : 14,
                        textDecoration: isDone ? 'line-through' : 'none',
                      }}
                    >
                      {task.title}
                    </Link>
                    {/* Priority pill */}
                    <span
                      className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                      style={{
                        background: `${prioColor}22`,
                        color: prioColor,
                        border: `1px solid ${prioColor}44`,
                      }}
                    >
                      {PRIORITY_LABEL[task.priority]}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    {task.description && (
                      <span
                        className="line-clamp-1 text-xs"
                        style={{ color: 'var(--lux-t-500)' }}
                      >
                        {task.description}
                      </span>
                    )}
                    {task.lead && (
                      <Link
                        href={`/leads/${task.lead.id}`}
                        className="flex items-center gap-1 text-xs font-medium hover:underline"
                        style={{ color: 'var(--lux-t-500)' }}
                      >
                        <User className="h-3 w-3" />
                        {task.lead.name}
                      </Link>
                    )}
                  </div>
                </div>

                {/* Due date */}
                <div
                  className="flex-shrink-0 text-right"
                  style={{ minWidth: 120 }}
                >
                  <div
                    className="flex items-center justify-end gap-1 text-sm font-semibold"
                    style={{
                      color: overdue && !isDone
                        ? 'var(--lux-red)'
                        : today && !isDone
                        ? 'var(--lux-gold-soft)'
                        : 'var(--lux-t-500)',
                    }}
                  >
                    {overdue && !isDone ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5" />
                    )}
                    {formatTaskDueDate(task.due_date, task.due_time)}
                  </div>
                  {overdue && !isDone && (
                    <span className="text-[11px] font-bold" style={{ color: 'var(--lux-red)' }}>
                      ATRASADA
                    </span>
                  )}
                  {today && !isDone && !overdue && (
                    <span className="text-[11px] font-bold" style={{ color: 'var(--lux-gold-soft)' }}>
                      HOJE
                    </span>
                  )}
                </div>

                {/* Assigned person */}
                {task.assigned_profile && (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={task.assigned_profile.avatar_url ?? undefined} />
                      <AvatarFallback
                        className="text-[10px] font-bold"
                        style={{
                          background: 'rgba(255,255,255,.08)',
                          color: 'var(--lux-t-500)',
                          border: '1px solid var(--lux-border)',
                        }}
                      >
                        {getInitials(task.assigned_profile.full_name)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}

                {/* Action buttons — always visible for active tasks */}
                {isActive ? (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <CompleteTaskDialog
                      taskId={task.id}
                      trigger={
                        <button
                          className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-90"
                          style={{
                            background: 'linear-gradient(180deg, var(--lux-green), #15924B)',
                            color: '#fff',
                            border: '1px solid var(--lux-green-line)',
                          }}
                        >
                          Concluir
                        </button>
                      }
                    />
                    <RescheduleTaskDialog
                      taskId={task.id}
                      currentDate={task.due_date}
                      currentTime={task.due_time}
                      trigger={
                        <button
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
                          style={{
                            background: 'rgba(255,255,255,.06)',
                            color: 'var(--lux-t-500)',
                            border: '1px solid var(--lux-border)',
                          }}
                        >
                          Reagendar
                        </button>
                      }
                    />
                  </div>
                ) : (
                  <Link href={`/tasks/${task.id}`} className="flex-shrink-0">
                    <ChevronRight
                      className="h-4 w-4"
                      style={{ color: 'var(--lux-t-400)' }}
                    />
                  </Link>
                )}
              </div>

              {/* Status chip for done tasks */}
              {isDone && (
                <div
                  className="border-t px-5 py-2 text-xs font-semibold"
                  style={{
                    borderColor: 'var(--lux-border-2)',
                    color: task.status === 'concluida' ? 'var(--lux-green)' : 'var(--lux-t-400)',
                  }}
                >
                  {STATUS_LABEL[task.status]}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile — existing card component */}
      <div className="flex flex-col gap-2 md:hidden">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="rounded-xl border p-4"
            style={{
              background: 'var(--lux-card)',
              borderColor: isOverdue(task.due_date, task.status)
                ? 'var(--lux-red-line)'
                : 'var(--lux-border)',
            }}
          >
            <TaskCard task={task} />
          </div>
        ))}
      </div>
    </>
  )
}
