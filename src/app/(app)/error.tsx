'use client'

import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function AppError({ error, reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 p-8 text-center">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-full"
        style={{ background: 'rgba(255,46,46,.10)' }}
      >
        <AlertTriangle className="h-7 w-7" style={{ color: 'var(--lux-red)' }} />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-black" style={{ color: 'var(--lux-t-900)', fontFamily: 'Archivo, sans-serif' }}>
          Algo deu errado
        </h2>
        <p className="text-sm" style={{ color: 'var(--lux-t-400)' }}>
          Ocorreu um erro inesperado. Tente novamente ou volte ao Dashboard.
        </p>
        {error.digest && (
          <p className="font-mono text-xs" style={{ color: 'var(--lux-t-400)' }}>
            Código: {error.digest}
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={reset}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Tentar novamente
        </Button>
        <Button asChild>
          <a href="/dashboard">Ir ao Dashboard</a>
        </Button>
      </div>
    </div>
  )
}
