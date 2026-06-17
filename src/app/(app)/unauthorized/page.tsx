import type { Metadata } from 'next'
import Link from 'next/link'
import { ShieldOff } from 'lucide-react'

import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Acesso Negado',
}

export default function UnauthorizedPage() {
  return (
    <div className="flex h-full min-h-[500px] flex-col items-center justify-center gap-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
        <ShieldOff className="h-8 w-8 text-destructive" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Acesso Negado</h1>
        <p className="max-w-sm text-muted-foreground">
          Você não tem permissão para acessar esta página.
          <br />
          Se acredita que isso é um erro, entre em contato com o seu gestor.
        </p>
      </div>

      <Button asChild variant="outline">
        <Link href="/dashboard">Voltar ao Dashboard</Link>
      </Button>
    </div>
  )
}
