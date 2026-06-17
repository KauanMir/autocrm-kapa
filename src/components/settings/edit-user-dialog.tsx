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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { updateUserRole } from '@/actions/users'
import { UpdateUserRoleSchema, type UpdateUserRoleInput } from '@/lib/validations/users'
import { ROLE_LABELS } from '@/constants/roles'
import type { Profile } from '@/types'

const ASSIGNABLE_ROLES = ['admin', 'sdr', 'seller'] as const

interface EditUserDialogProps {
  user: Profile
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditUserDialog({ user, open, onOpenChange }: EditUserDialogProps) {
  const [isPending, startTransition] = useTransition()

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { isDirty },
  } = useForm<UpdateUserRoleInput>({
    resolver: zodResolver(UpdateUserRoleSchema),
    defaultValues: { userId: user.id, role: user.role as UpdateUserRoleInput['role'] },
  })

  const role = watch('role')

  function onSubmit(data: UpdateUserRoleInput) {
    startTransition(async () => {
      const result = await updateUserRole(data)
      if (result.success) {
        toast.success('Perfil atualizado com sucesso.')
        onOpenChange(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Editar Usuário</DialogTitle>
          <DialogDescription>
            Altere o perfil de <strong>{user.full_name}</strong>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Perfil</Label>
            <Select
              value={role}
              onValueChange={(v) =>
                setValue('role', v as UpdateUserRoleInput['role'], { shouldDirty: true })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASSIGNABLE_ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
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
