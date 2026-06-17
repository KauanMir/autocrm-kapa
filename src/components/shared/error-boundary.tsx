'use client'

import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    // Next.js 15 special errors must propagate — not be swallowed by this boundary.
    // notFound() and redirect() throw errors that Next.js handles at the framework level.
    const msg = error?.message ?? ''
    const digest = (error as Error & { digest?: string }).digest ?? ''
    if (
      msg === 'NEXT_NOT_FOUND' ||
      msg === 'NEXT_REDIRECT' ||
      digest.startsWith('NEXT_')
    ) {
      throw error
    }
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      const err = this.state.error
      const digest = (err as (Error & { digest?: string }) | undefined)?.digest

      return (
        <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <div className="space-y-1">
            <p className="font-medium">Algo deu errado</p>
            <p className="text-sm text-muted-foreground">
              Um erro inesperado ocorreu neste componente.
            </p>
          </div>

          {/* Error digest — always safe to show (opaque ID for support) */}
          {digest && (
            <p className="font-mono text-xs" style={{ color: 'var(--lux-t-400)' }}>
              Código: {digest}
            </p>
          )}

          {/* Stack details — development only, never in production */}
          {process.env.NODE_ENV !== 'production' && err && (
            <div className="mt-1 w-full max-w-xl rounded border border-destructive/30 bg-destructive/5 p-3 text-left">
              <p className="break-all font-mono text-xs font-semibold text-destructive">
                {err.name}: {err.message}
              </p>
              {err.stack && (
                <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all font-mono text-[10px] text-muted-foreground">
                  {err.stack}
                </pre>
              )}
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => this.setState({ hasError: false })}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Tentar novamente
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
