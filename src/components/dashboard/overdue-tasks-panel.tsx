import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import type { OverdueTaskItem } from '@/types/dashboard'

interface OverdueTasksPanelProps {
  tasks: OverdueTaskItem[]
}

export function OverdueTasksPanel({ tasks }: OverdueTasksPanelProps) {
  return (
    <Card className="border-[var(--lux-red-line)] bg-[rgba(255,46,46,.05)]">
      <CardHeader className="flex flex-row items-center gap-2 pb-3">
        <AlertTriangle className="h-4 w-4 text-[var(--lux-urgent)]" />
        <CardTitle className="text-sm font-medium text-[var(--lux-txt-hi)]">Tarefas Atrasadas</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        {tasks.length === 0 ? (
          <div className="px-6 py-6 text-center">
            <p className="text-sm text-[var(--lux-success)]">✓ Nenhuma tarefa atrasada</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[var(--lux-line)]">
              {tasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="flex items-start gap-3 px-6 py-3 hover:bg-[var(--lux-red-bg)] transition-colors"
                >
                  <Avatar className="mt-0.5 h-6 w-6 shrink-0">
                    {task.assigneeAvatar && (
                      <AvatarImage src={task.assigneeAvatar} alt={task.assigneeName} />
                    )}
                    <AvatarFallback className="text-[10px] bg-[var(--lux-surface-2)] text-[var(--lux-t-500)]">
                      {getInitials(task.assigneeName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-medium text-[var(--lux-txt-hi)]">{task.title}</p>
                    {task.leadName && (
                      <p className="truncate text-xs text-[var(--lux-t-500)]">{task.leadName}</p>
                    )}
                    <p className="text-xs text-[var(--lux-urgent)]">
                      {task.assigneeName} · há {task.daysOverdue}{' '}
                      {task.daysOverdue === 1 ? 'dia' : 'dias'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="border-t border-[var(--lux-line)] px-6 py-3">
              <Link
                href="/tasks?status=atrasada"
                className="text-xs font-medium text-[var(--lux-ferrari-soft)] hover:underline"
              >
                Ver todas as tarefas atrasadas →
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
