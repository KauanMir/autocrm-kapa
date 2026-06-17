'use client'

import { useTransition } from 'react'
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
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { updateStage } from '@/actions/pipeline-settings'
import { UpdateStageSchema, type UpdateStageInput } from '@/lib/validations/pipeline-settings'
import { cn } from '@/lib/utils'
import type { PipelineStage } from '@/types/pipeline'

const PRESET_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#10b981',
  '#06b6d4', '#3b82f6', '#64748b',
]

interface EditStageDialogProps {
  stage: PipelineStage
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditStageDialog({ stage, open, onOpenChange }: EditStageDialogProps) {
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<UpdateStageInput>({
    resolver: zodResolver(UpdateStageSchema),
    defaultValues: {
      id: stage.id,
      name: stage.name,
      description: stage.description ?? '',
      color: stage.color ?? '',
      position: stage.position,
    },
  })

  const color = watch('color')

  function onSubmit(data: UpdateStageInput) {
    startTransition(async () => {
      const result = await updateStage(data)
      if (result.success) {
        toast.success('Etapa atualizada.')
        onOpenChange(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Editar Etapa</DialogTitle>
          <DialogDescription>Altere os dados de <strong>{stage.name}</strong>.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register('id')} />

          <div className="space-y-1.5">
            <Label htmlFor="es-name">Nome *</Label>
            <Input id="es-name" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="es-description">Descrição</Label>
            <Textarea id="es-description" {...register('description')} rows={2} />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="es-position">Posição</Label>
              <Input id="es-position" type="number" min={0} {...register('position')} />
              {errors.position && (
                <p className="text-xs text-destructive">{errors.position.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="es-color">Cor (hex)</Label>
              <Input id="es-color" {...register('color')} placeholder="#3b82f6" maxLength={7} />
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
                onClick={() => setValue('color', '', { shouldDirty: true })}
                className={cn(
                  'size-7 rounded-full border-2 bg-muted transition-transform hover:scale-110',
                  !color ? 'border-foreground' : 'border-transparent'
                )}
                title="Sem cor"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || !isDirty}>
              {isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
