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
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cancelSale } from '@/actions/sales'

interface CancelSaleDialogProps {
  saleId: string
  trigger?: React.ReactNode
}

export function CancelSaleDialog({ saleId, trigger }: CancelSaleDialogProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!reason.trim()) {
      toast.error('Informe o motivo do cancelamento.')
      return
    }

    startTransition(async () => {
      const result = await cancelSale({
        saleId,
        cancelled_reason: reason.trim(),
      })

      if (result.success) {
        toast.success('Venda cancelada.')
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
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-destructive hover:text-destructive"
          >
            <XCircle className="h-4 w-4" />
            Cancelar venda
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar Venda</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Esta ação é irreversível. Informe o motivo do cancelamento.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="cancel-reason">Motivo do cancelamento *</Label>
              <Textarea
                id="cancel-reason"
                placeholder="Descreva o motivo do cancelamento..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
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
                Voltar
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isPending || !reason.trim()}
              >
                {isPending ? 'Cancelando...' : 'Confirmar cancelamento'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
