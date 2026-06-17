'use client'

import { useState, useTransition } from 'react'
import { ClipboardCheck } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { recordVisitResult } from '@/actions/visits'

interface RecordVisitDialogProps {
  visitId: string
  trigger?: React.ReactNode
}

export function RecordVisitDialog({ visitId, trigger }: RecordVisitDialogProps) {
  const [open, setOpen] = useState(false)
  const [outcome, setOutcome] = useState<'realizada' | 'nao_compareceu'>('realizada')
  const [resultNotes, setResultNotes] = useState('')
  const [noShowReason, setNoShowReason] = useState('')
  const [isPending, startTransition] = useTransition()

  const isRealizada = outcome === 'realizada'

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (isRealizada && resultNotes.trim().length < 20) {
      toast.error('Observações devem ter pelo menos 20 caracteres.')
      return
    }

    startTransition(async () => {
      const result = await recordVisitResult({
        visitId,
        outcome,
        resultNotes: isRealizada ? resultNotes.trim() : null,
        noShowReason: !isRealizada ? noShowReason.trim() || null : null,
      })

      if (result.success) {
        toast.success(isRealizada ? 'Visita registrada como realizada.' : 'No-show registrado.')
        setResultNotes('')
        setNoShowReason('')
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
            <ClipboardCheck className="h-3.5 w-3.5" />
            Registrar resultado
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Resultado da Visita</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Resultado *</Label>
              <Select
                value={outcome}
                onValueChange={(v) => setOutcome(v as 'realizada' | 'nao_compareceu')}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realizada">Visita realizada</SelectItem>
                  <SelectItem value="nao_compareceu">Cliente não compareceu</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isRealizada ? (
              <div className="space-y-1.5">
                <Label htmlFor="result-notes">
                  Observações * <span className="text-muted-foreground">(mín. 20 caracteres)</span>
                </Label>
                <Textarea
                  id="result-notes"
                  placeholder="Descreva como foi a visita, interesse do cliente, veículos mostrados..."
                  value={resultNotes}
                  onChange={(e) => setResultNotes(e.target.value)}
                  rows={4}
                  disabled={isPending}
                  autoFocus
                />
                <p className="text-right text-xs text-muted-foreground">
                  {resultNotes.trim().length}/20 mín.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="no-show-reason">Motivo do não comparecimento (opcional)</Label>
                <Textarea
                  id="no-show-reason"
                  placeholder="Cliente não respondeu, cancelou no último momento..."
                  value={noShowReason}
                  onChange={(e) => setNoShowReason(e.target.value)}
                  rows={3}
                  disabled={isPending}
                  autoFocus
                />
              </div>
            )}

            {!isRealizada && (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
                Uma tarefa de reagendamento será criada automaticamente.
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isPending || (isRealizada && resultNotes.trim().length < 20)}
              >
                {isPending ? 'Salvando...' : 'Confirmar resultado'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
