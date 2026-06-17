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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { closeNegotiation } from '@/actions/negotiations'

interface CloseDealDialogProps {
  negotiationId: string
  proposedPrice: number
  trigger?: React.ReactNode
}

export function CloseDealDialog({ negotiationId, proposedPrice, trigger }: CloseDealDialogProps) {
  const [open, setOpen] = useState(false)
  const [finalPrice, setFinalPrice] = useState(String(proposedPrice))
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const price = parseFloat(finalPrice.replace(',', '.'))
    if (isNaN(price) || price <= 0) {
      toast.error('Informe um valor final válido.')
      return
    }

    startTransition(async () => {
      const result = await closeNegotiation({ negotiationId, final_price: price })
      if (result.success) {
        toast.success('Negociação fechada! Venda criada automaticamente.')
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
          <Button size="sm" className="gap-1.5 bg-green-600 hover:bg-green-700">
            <CheckCircle className="h-4 w-4" />
            Fechar negócio
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Fechar Negociação</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Confirme o valor final da venda. Uma venda será criada automaticamente.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="final-price">Valor final (R$) *</Label>
              <Input
                id="final-price"
                type="number"
                step="0.01"
                min="0.01"
                value={finalPrice}
                onChange={(e) => setFinalPrice(e.target.value)}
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
              <Button
                type="submit"
                disabled={isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {isPending ? 'Fechando...' : 'Confirmar fechamento'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
