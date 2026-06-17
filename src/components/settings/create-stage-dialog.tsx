'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createStage } from '@/actions/pipeline-settings'
import { CreateStageSchema, type CreateStageInput } from '@/lib/validations/pipeline-settings'
import { cn } from '@/lib/utils'

const PRESET_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#10b981',
  '#06b6d4', '#3b82f6', '#64748b',
]

interface CreateStageDialogProps {
  children: React.ReactNode
  nextPosition: number
}

export function CreateStageDialog({ children, nextPosition }: CreateStageDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateStageInput>({
    resolver: zodResolver(CreateStageSchema),
    defaultValues: { name: '', description: '', color: null, position: nextPosition },
  })

  const color = watch('color')

  function onSubmit(data: CreateStageInput) {
    startTransition(async () => {
      const result = await createStage(data)
      if (result.success) {
        toast.success('Etapa criada com sucesso.')
        reset()
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Nova Etapa</DialogTitle>
          <DialogDescription>
            Adicione uma nova etapa ao pipeline da sua empresa.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cs-name">Nome *</Label>
            <Input id="cs-name" {...register('name')} placeholder="Ex: Proposta Enviada" />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-description">Descrição</Label>
            <Textarea
              id="cs-description"
              {...register('description')}
              placeholder="Descreva o objetivo desta etapa..."
              rows={2}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="cs-position">Posição</Label>
              <Input id="cs-position" type="number" min={0} {...register('position')} />
              {errors.position && (
                <p className="text-xs text-destructive">{errors.position.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cs-color">Cor (hex)</Label>
              <Input
                id="cs-color"
                {...register('color')}
                placeholder="#3b82f6"
                maxLength={7}
              />
              {errors.color && (
                <p className="text-xs text-destructive">{errors.color.message}</p>
              )}
            </div>
          </div>

          {/* Color presets */}
          <div className="space-y-1.5">
            <Label>Cores predefinidas</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('color', c, { shouldDirty: true })}
                  className={cn(
                    'size-7 rounded-full border-2 transition-transform hover:scale-110',
                    color === c ? 'border-foreground' : 'border-transparent'
                  )}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
              <button
                type="button"
                onClick={() => setValue('color', null, { shouldDirty: true })}
                className={cn(
                  'size-7 rounded-full border-2 bg-muted transition-transform hover:scale-110',
                  !color ? 'border-foreground' : 'border-transparent'
                )}
                title="Sem cor"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Criando...' : 'Criar etapa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
