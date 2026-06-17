'use client'

import { Plus, CheckSquare } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TaskCard } from './task-card'
import { TaskFormDialog } from './task-form-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import type { TaskWithRelations } from '@/types/tasks'
import type { SellerOption } from '@/types/leads'

interface LeadTasksCardProps {
  tasks: TaskWithRelations[]
  leadId: string
  leadName: string
  sellers: SellerOption[]
}

export function LeadTasksCard({ tasks, leadId, leadName, sellers }: LeadTasksCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-semibold">
          Tarefas{tasks.length > 0 ? ` (${tasks.length})` : ''}
        </CardTitle>
        <TaskFormDialog
          sellers={sellers}
          defaultLeadId={leadId}
          defaultLeadName={leadName}
          trigger={
            <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Nova tarefa
            </Button>
          }
        />
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <EmptyState
            icon={<CheckSquare className="h-5 w-5" />}
            title="Nenhuma tarefa"
            description="Crie a primeira tarefa para este lead."
          />
        ) : (
          <div className="divide-y">
            {tasks.map((task) => (
              <div key={task.id} className="py-4 first:pt-0 last:pb-0">
                <TaskCard task={task} showLead={false} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
