'use client'

import { useState, useTransition } from 'react'
import { XCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { loseNegotiation } from '@/actions/negotiations'
import type { LossReason } from '@/types'

const LOSS_REASONS: { value: LossReason; label: string }[] = [
  { value: 'preco', label: 'Preço' },
  { value: 'produto', label: 'Produto' },
  { value: 'concorrente', label: 'Concorrente' },
  { value: 'prazo', label: 'Prazo' },
  { value: 'credito_negado', label: 'Crédito Negado' },
  { value: 'desistencia', label: 'Desistência' },
  { value: 'sem_contato', label: 'Sem Contato' },
  { value: 'outro', label: 'Outro' },
]

interface LoseDealDialogProps {
  negotiationId: string
  trigger?: React.ReactNode
}

export function LoseDealDialog({ negotiationId, trigger }: LoseDealDialogProps) {
  const [open, setOpen] = useState(false)
  const [lostReason, setLostReason] = useState<LossReason | ''>('')
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!lostReason) {
      toast.error('Selecione o motivo da perda.')
      return
    }

    startTransition(async () => {
      const result = await loseNegotiation({
        negotiationId,
        lost_reason: lostReason as LossReason,
        lost_reason_notes: notes.trim() || null,
      })

      if (result.success) {
        toast.success('Negociação marcada como perdida.')
        setLostReason('')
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
            className="gap-1.5 text-destructive hover:text-destructive"
          >
            <XCircle className="h-4 w-4" />
            Perder negociação
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Negociação Perdida</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Motivo da perda *</Label>
              <Select
                value={lostReason}
                onValueChange={(v) => setLostReason(v as LossReason)}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o motivo..." />
                </SelectTrigger>
                <SelectContent>
                  {LOSS_REASONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="loss-notes">Observações (opcional)</Label>
              <Textarea
                id="loss-notes"
                placeholder="Descreva o motivo da perda..."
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
              <Button type="submit" variant="destructive" disabled={isPending || !lostReason}>
                {isPending ? 'Salvando...' : 'Confirmar perda'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
