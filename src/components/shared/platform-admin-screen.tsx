import { Building2 } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'

interface PlatformAdminScreenProps {
  moduleName: string
}

export function PlatformAdminScreen({ moduleName }: PlatformAdminScreenProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 py-20 text-center">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-full"
        style={{ background: 'rgba(255,255,255,.06)' }}
      >
        <Building2 className="h-7 w-7" style={{ color: 'var(--lux-t-400)' }} />
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-semibold" style={{ color: 'var(--lux-t-700)' }}>{moduleName}</p>
        <p className="max-w-sm text-xs" style={{ color: 'var(--lux-t-400)' }}>
          Este módulo pertence às revendas cadastradas na plataforma e não está disponível
          para administradores da AutoCRM.
        </p>
      </div>
      <Button variant="outline" size="sm" asChild>
        <Link href={ROUTES.DASHBOARD}>Voltar ao Dashboard</Link>
      </Button>
    </div>
  )
}
