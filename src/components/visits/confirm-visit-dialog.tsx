'use client'

import { useState, useTransition } from 'react'
import { CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { confirmVisit } from '@/actions/visits'

interface ConfirmVisitDialogProps {
  visitId: string
  trigger?: React.ReactNode
}

export function ConfirmVisitDialog({ visitId, trigger }: ConfirmVisitDialogProps) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = await confirmVisit({ visitId, confirmationNotes: notes.trim() || null })
      if (result.success) {
        toast.success('Visita confirmada.')
        setNotes('')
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
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 text-xs text-blue-600 hover:text-blue-700"
          >
            <CheckCircle className="h-3.5 w-3.5" />
            Confirmar
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Visita</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="confirm-notes">Observações (opcional)</Label>
              <Textarea
                id="confirm-notes"
                placeholder="Cliente confirmou, veículo preparado..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                disabled={isPending}
                autoFocus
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
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Confirmando...' : 'Confirmar visita'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
