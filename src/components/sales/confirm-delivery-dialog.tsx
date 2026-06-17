'use client'

import { useState, useTransition } from 'react'
import { PackageCheck } from 'lucide-react'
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
import { confirmDelivery } from '@/actions/sales'

interface ConfirmDeliveryDialogProps {
  saleId: string
  trigger?: React.ReactNode
}

export function ConfirmDeliveryDialog({ saleId, trigger }: ConfirmDeliveryDialogProps) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    startTransition(async () => {
      const result = await confirmDelivery({
        saleId,
        delivery_notes: notes.trim() || null,
      })

      if (result.success) {
        toast.success('Entrega confirmada com sucesso!')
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
          <Button size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
            <PackageCheck className="h-4 w-4" />
            Confirmar entrega
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Entrega</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Confirme que o veículo foi entregue ao cliente.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="delivery-notes">Observações (opcional)</Label>
              <Textarea
                id="delivery-notes"
                placeholder="Detalhes sobre a entrega..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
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
              <Button
                type="submit"
                disabled={isPending}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isPending ? 'Confirmando...' : 'Confirmar entrega'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
