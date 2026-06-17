'use client'

import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { updateProfile } from '@/actions/account'
import { UpdateProfileSchema, type UpdateProfileInput } from '@/lib/validations/account'
import { ROLE_LABELS } from '@/constants/roles'
import { getInitials } from '@/lib/utils'
import type { Profile } from '@/types'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AccountFormProps {
  profile: Profile
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AccountForm({ profile }: AccountFormProps) {
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: {
      full_name: profile.full_name,
      phone: profile.phone ?? '',
    },
  })

  function onSubmit(data: UpdateProfileInput) {
    startTransition(async () => {
      const result = await updateProfile(data)
      if (result.success) {
        toast.success('Perfil atualizado.')
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Meu Perfil</CardTitle>
        <CardDescription>Informações básicas da sua conta no AutoCRM.</CardDescription>
      </CardHeader>

      <CardContent>
        {/* User identity header */}
        <div className="mb-6 flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="text-lg">
              {getInitials(profile.full_name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{profile.full_name}</p>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
            <Badge variant="secondary" className="mt-1 text-xs">
              {ROLE_LABELS[profile.role]}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="acc-name">Nome completo *</Label>
            <Input id="acc-name" {...register('full_name')} />
            {errors.full_name && (
              <p className="text-xs text-destructive">{errors.full_name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="acc-email">E-mail</Label>
            <Input
              id="acc-email"
              type="email"
              value={profile.email}
              disabled
              className="cursor-not-allowed opacity-60"
            />
            <p className="text-xs text-muted-foreground">
              O e-mail não pode ser alterado por aqui. Contate o administrador.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="acc-phone">Telefone</Label>
            <Input
              id="acc-phone"
              {...register('phone')}
              placeholder="(11) 99999-0000"
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending || !isDirty}>
              {isPending ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
