'use client'

import { useState, useTransition } from 'react'
import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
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
import { deleteLead } from '@/actions/leads'

interface DeleteLeadButtonProps {
  leadId: string
  leadName: string
}

export function DeleteLeadButton({ leadId, leadName }: DeleteLeadButtonProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteLead(leadId)
      if (result.success) {
        toast.success('Lead excluído.')
        router.push('/leads')
      } else {
        toast.error(result.error)
        setOpen(false)
      }
    })
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="gap-2"
        style={{ color: 'var(--lux-t-500)' }}
        onClick={() => setOpen(true)}
      >
        <Trash2 className="h-4 w-4" />
        Excluir
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ color: 'var(--lux-txt-hi)' }}>
              Excluir Lead
            </DialogTitle>
            <DialogDescription style={{ color: 'var(--lux-t-500)' }}>
              Tem certeza que deseja excluir o lead{' '}
              <strong style={{ color: 'var(--lux-t-900)' }}>{leadName}</strong>? Esta ação
              não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={isPending}
              style={{ color: 'var(--lux-t-500)' }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isPending}
              style={{
                backgroundColor: 'var(--lux-ferrari)',
                color: '#fff',
                borderColor: 'transparent',
              }}
              className="hover:opacity-90 transition-opacity"
            >
              {isPending ? 'Excluindo...' : 'Excluir definitivamente'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
