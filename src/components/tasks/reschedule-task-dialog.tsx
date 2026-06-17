'use client'

import { useState, useTransition } from 'react'
import { CalendarClock } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { rescheduleTask } from '@/actions/tasks'

interface RescheduleTaskDialogProps {
  taskId: string
  currentDate?: string | null
  currentTime?: string | null
  trigger?: React.ReactNode
}

export function RescheduleTaskDialog({
  taskId,
  currentDate,
  currentTime,
  trigger,
}: RescheduleTaskDialogProps) {
  const [open, setOpen] = useState(false)
  const [dueDate, setDueDate] = useState(currentDate ?? '')
  const [dueTime, setDueTime] = useState(currentTime ?? '')
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!dueDate) {
      toast.error('Selecione uma nova data.')
      return
    }

    startTransition(async () => {
      const result = await rescheduleTask({
        taskId,
        dueDate,
        dueTime: dueTime || null,
        reason: reason.trim() || null,
      })

      if (result.success) {
        toast.success('Tarefa reagendada.')
        setReason('')
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <>
      <span onClick={() => setOpen(true)}>
        {trigger ?? (
          <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
            <CalendarClock className="h-3.5 w-3.5" />
            Reagendar
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reagendar Tarefa</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="reschedule-date">Nova data *</Label>
                <Input
                  id="reschedule-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isPending}
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reschedule-time">Horário</Label>
                <Input
                  id="reschedule-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  disabled={isPending || !dueDate}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reschedule-reason">Motivo (opcional)</Label>
              <Textarea
                id="reschedule-reason"
                placeholder="Por que está reagendando esta tarefa?"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                disabled={isPending}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending || !dueDate}>
                {isPending ? 'Salvando...' : 'Confirmar reagendamento'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
