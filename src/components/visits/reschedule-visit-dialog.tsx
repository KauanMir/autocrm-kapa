'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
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
import { rescheduleVisit } from '@/actions/visits'
import { getVisitDateParts } from '@/lib/utils'

interface RescheduleVisitDialogProps {
  visitId: string
  currentScheduledAt?: string | null
  trigger?: React.ReactNode
}

export function RescheduleVisitDialog({
  visitId,
  currentScheduledAt,
  trigger,
}: RescheduleVisitDialogProps) {
  const router = useRouter()
  const current = currentScheduledAt ? getVisitDateParts(currentScheduledAt) : null

  const [open, setOpen] = useState(false)
  const [visitDate, setVisitDate] = useState(current?.date ?? '')
  const [visitTime, setVisitTime] = useState(current?.time ?? '')
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!visitDate || !visitTime) {
      toast.error('Selecione a nova data e horário.')
      return
    }

    const scheduledAt = new Date(`${visitDate}T${visitTime}:00`).toISOString()

    startTransition(async () => {
      const result = await rescheduleVisit({
        visitId,
        scheduled_at: scheduledAt,
        notes: notes.trim() || null,
      })

      if (result.success) {
        toast.success('Visita reagendada.')
        setNotes('')
        setOpen(false)
        router.push(`/visits/${result.data.newVisitId}`)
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
            <DialogTitle>Reagendar Visita</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="reschedule-date">Nova data *</Label>
                <Input
                  id="reschedule-date"
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  disabled={isPending}
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reschedule-time">Horário *</Label>
                <Input
                  id="reschedule-time"
                  type="time"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reschedule-notes">Motivo (opcional)</Label>
              <Textarea
                id="reschedule-notes"
                placeholder="Por que está reagendando esta visita?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
              <Button type="submit" disabled={isPending || !visitDate || !visitTime}>
                {isPending ? 'Reagendando...' : 'Confirmar reagendamento'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
