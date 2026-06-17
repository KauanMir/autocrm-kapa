'use client'

import { useState, useTransition } from 'react'
import { MessageSquarePlus } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { addProposal } from '@/actions/negotiations'
import type { PaymentMethod } from '@/types'

interface AddProposalDialogProps {
  negotiationId: string
  trigger?: React.ReactNode
}

export function AddProposalDialog({ negotiationId, trigger }: AddProposalDialogProps) {
  const [open, setOpen] = useState(false)
  const [direction, setDirection] = useState<'seller_to_client' | 'client_to_seller'>(
    'seller_to_client'
  )
  const [price, setPrice] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('')
  const [downPayment, setDownPayment] = useState('')
  const [installments, setInstallments] = useState('')
  const [extras, setExtras] = useState('')
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()

  function reset() {
    setPrice('')
    setPaymentMethod('')
    setDownPayment('')
    setInstallments('')
    setExtras('')
    setNotes('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const priceNum = parseFloat(price.replace(',', '.'))
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Informe um valor válido.')
      return
    }

    startTransition(async () => {
      const result = await addProposal({
        negotiation_id: negotiationId,
        direction,
        price: priceNum,
        payment_method: paymentMethod || null,
        down_payment: downPayment ? parseFloat(downPayment.replace(',', '.')) : null,
        installments: installments ? parseInt(installments) : null,
        extras: extras.trim() || null,
        notes: notes.trim() || null,
      })

      if (result.success) {
        toast.success('Proposta registrada.')
        reset()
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
          <Button variant="outline" size="sm" className="gap-1.5">
            <MessageSquarePlus className="h-4 w-4" />
            Nova proposta
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset() }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar Proposta</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Direção *</Label>
              <Select
                value={direction}
                onValueChange={(v) => setDirection(v as typeof direction)}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seller_to_client">Vendedor → Cliente</SelectItem>
                  <SelectItem value="client_to_seller">Cliente → Vendedor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proposal-price">Valor proposto (R$) *</Label>
              <Input
                id="proposal-price"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={isPending}
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Forma de pagamento</Label>
                <Select
                  value={paymentMethod || '__none__'}
                  onValueChange={(v) => setPaymentMethod(v === '__none__' ? '' : (v as PaymentMethod))}
                  disabled={isPending}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="—" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">—</SelectItem>
                    <SelectItem value="a_vista">À Vista</SelectItem>
                    <SelectItem value="financiamento">Financiamento</SelectItem>
                    <SelectItem value="consorcio">Consórcio</SelectItem>
                    <SelectItem value="leasing">Leasing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prop-installments">Parcelas</Label>
                <Input
                  id="prop-installments"
                  type="number"
                  min="1"
                  placeholder="—"
                  value={installments}
                  onChange={(e) => setInstallments(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prop-down">Entrada (R$)</Label>
              <Input
                id="prop-down"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prop-extras">Extras</Label>
              <Input
                id="prop-extras"
                placeholder="Película, tapete, alarme..."
                value={extras}
                onChange={(e) => setExtras(e.target.value)}
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prop-notes">Observações</Label>
              <Textarea
                id="prop-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
              <Button type="submit" disabled={isPending || !price}>
                {isPending ? 'Salvando...' : 'Registrar proposta'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
