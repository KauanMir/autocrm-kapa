'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { resetPassword } from '@/actions/auth'
import { ResetPasswordSchema, type ResetPasswordInput } from '@/lib/validations/auth'

export function ResetPasswordForm() {
  const [sent, setSent] = useState(false)
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
  })

  function onSubmit(data: ResetPasswordInput) {
    startTransition(async () => {
      const result = await resetPassword(data)
      if (result.success) {
        setSent(true)
        toast.success('E-mail enviado! Verifique sua caixa de entrada.')
      } else {
        toast.error(result.error)
      }
    })
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="flex justify-center">
          <CheckCircle className="h-12 w-12 text-green-500" />
        </div>
        <div className="space-y-1">
          <p className="font-medium">E-mail enviado!</p>
          <p className="text-sm text-muted-foreground">
            Enviamos um link de recuperação para{' '}
            <span className="font-medium">{getValues('email')}</span>.
            <br />
            Verifique sua caixa de entrada (e o spam).
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          autoFocus
          disabled={isPending}
          aria-invalid={!!errors.email}
          {...register('email')}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isPending ? 'Enviando...' : 'Enviar link de recuperação'}
      </Button>
    </form>
  )
}
