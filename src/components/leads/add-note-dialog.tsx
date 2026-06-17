'use client'

import { useState, useTransition } from 'react'
import { MessageSquare } from 'lucide-react'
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
import { addLeadNote } from '@/actions/leads'

interface AddNoteDialogProps {
  leadId: string
  trigger?: React.ReactNode
}

export function AddNoteDialog({ leadId, trigger }: AddNoteDialogProps) {
  const [open, setOpen] = useState(false)
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (content.trim().length < 3) {
      toast.error('Observação muito curta.')
      return
    }

    startTransition(async () => {
      try {
        const result = await addLeadNote({ leadId, content: content.trim() })
        if (result.success) {
          toast.success('Observação adicionada.')
          setContent('')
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
            <MessageSquare className="h-4 w-4" />
            Adicionar observação
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ color: 'var(--lux-txt-hi)' }}>
              Adicionar Observação
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="note-content" style={{ color: 'var(--lux-t-700)' }}>
                Observação
              </Label>
              <Textarea
                id="note-content"
                placeholder="Escreva sua observação sobre este lead..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                disabled={isPending}
                autoFocus
              />
              <p className="text-right text-xs" style={{ color: 'var(--lux-t-400)' }}>
                {content.length}/2000
              </p>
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
                disabled={isPending || content.trim().length < 3}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #A9831F 100%)',
                  color: '#060606',
                  borderColor: 'transparent',
                }}
                className="font-semibold hover:opacity-90 transition-opacity"
              >
                {isPending ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
