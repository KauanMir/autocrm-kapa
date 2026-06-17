'use client'

import { useState, useTransition } from 'react'
import { UserCheck } from 'lucide-react'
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
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { assignLead } from '@/actions/leads'
import { getInitials } from '@/lib/utils'
import type { SellerOption } from '@/types/leads'

interface AssignLeadDialogProps {
  leadId: string
  currentAssignedId: string | null
  sellers: SellerOption[]
  trigger?: React.ReactNode
}

export function AssignLeadDialog({
  leadId,
  currentAssignedId,
  sellers,
  trigger,
}: AssignLeadDialogProps) {
  const [open, setOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(currentAssignedId ?? '__none__')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    startTransition(async () => {
      try {
        const assignedTo = selectedId === '__none__' ? null : selectedId
        const result = await assignLead({ leadId, assignedTo })
        if (result.success) {
          toast.success(assignedTo ? 'Responsável atualizado.' : 'Responsável removido.')
          setOpen(false)
        } else {
          toast.error(result.error)
        }
      } catch {
        toast.error('Ocorreu um erro inesperado.')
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
            style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
          >
            <UserCheck className="h-4 w-4" />
            Transferir
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ color: 'var(--lux-txt-hi)' }}>
              Transferir Responsável
            </DialogTitle>
            <DialogDescription style={{ color: 'var(--lux-t-500)' }}>
              Selecione o vendedor ou SDR que será responsável por este lead.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label style={{ color: 'var(--lux-t-700)' }}>Responsável</Label>
              <Select value={selectedId} onValueChange={setSelectedId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar responsável..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Sem responsável</SelectItem>
                  {sellers.map((seller) => (
                    <SelectItem key={seller.id} value={seller.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={seller.avatar_url ?? undefined} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(seller.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        {seller.full_name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                disabled={isPending}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #A9831F 100%)',
                  color: '#060606',
                  borderColor: 'transparent',
                }}
                className="font-semibold hover:opacity-90 transition-opacity"
              >
                {isPending ? 'Salvando...' : 'Confirmar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
