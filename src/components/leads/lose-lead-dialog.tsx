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
  DialogDescription,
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
import { loseLead } from '@/actions/leads'
import type { LossReason } from '@/types'

const LOSS_REASONS: { value: LossReason; label: string }[] = [
  { value: 'preco', label: 'Preço' },
  { value: 'produto', label: 'Produto não disponível' },
  { value: 'concorrente', label: 'Fechou com concorrente' },
  { value: 'prazo', label: 'Prazo de entrega' },
  { value: 'credito_negado', label: 'Crédito negado' },
  { value: 'desistencia', label: 'Desistência do cliente' },
  { value: 'sem_contato', label: 'Sem contato / sumiu' },
  { value: 'outro', label: 'Outro' },
]

interface LoseLeadDialogProps {
  leadId: string
  trigger?: React.ReactNode
}

export function LoseLeadDialog({ leadId, trigger }: LoseLeadDialogProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<LossReason | ''>('')
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!reason) {
      toast.error('Selecione o motivo de perda.')
      return
    }

    startTransition(async () => {
      const result = await loseLead({
        leadId,
        lostReason: reason as LossReason,
        lostReasonNotes: notes || null,
      })
      if (result.success) {
        toast.success('Lead marcado como perdido.')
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
            className="gap-2"
            style={{ borderColor: 'rgba(255,46,46,0.30)', color: 'var(--lux-ferrari-soft)' }}
          >
            <XCircle className="h-4 w-4" />
            Marcar como perdido
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ color: 'var(--lux-txt-hi)' }}>
              Marcar Lead como Perdido
            </DialogTitle>
            <DialogDescription style={{ color: 'var(--lux-t-500)' }}>
              Informe o motivo para que possamos melhorar nossa abordagem.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label style={{ color: 'var(--lux-t-700)' }}>
                Motivo de perda{' '}
                <span style={{ color: 'var(--lux-ferrari-soft)' }}>*</span>
              </Label>
              <Select
                value={reason}
                onValueChange={(v) => setReason(v as LossReason)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar motivo..." />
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

            <div className="space-y-2">
              <Label htmlFor="loss-notes" style={{ color: 'var(--lux-t-700)' }}>
                Observações (opcional)
              </Label>
              <Textarea
                id="loss-notes"
                placeholder="Detalhes adicionais sobre a perda..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                disabled={isPending}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                disabled={isPending}
                style={{ color: 'var(--lux-t-500)' }}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isPending || !reason}
                style={{
                  backgroundColor: 'var(--lux-ferrari)',
                  color: '#fff',
                  borderColor: 'transparent',
                }}
                className="hover:opacity-90 transition-opacity"
              >
                {isPending ? 'Salvando...' : 'Confirmar Perda'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
