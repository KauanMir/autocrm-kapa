import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Recuperar Senha',
}

export default function ResetPasswordPage() {
  return (
    <Card className="shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl font-bold">Recuperar senha</CardTitle>
        <CardDescription>
          Digite seu e-mail para receber o link de recuperação.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <ResetPasswordForm />

        <div className="text-center">
          <Link
            href={ROUTES.LOGIN}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao login
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
