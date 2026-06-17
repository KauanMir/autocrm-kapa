import { Suspense } from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Handshake } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getNegotiations, getNegotiationMetrics } from '@/queries/negotiations'
import { getCompanySellers } from '@/queries/leads'
import { DealDashboard } from '@/components/negotiations/deal-dashboard'
import { DealFilters } from '@/components/negotiations/deal-filters'
import { DealTable } from '@/components/negotiations/deal-table'
import { DealFormDialog } from '@/components/negotiations/deal-form-dialog'
import { Pagination } from '@/components/shared/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'
import type { NegotiationStatus } from '@/types'

export const metadata: Metadata = { title: 'Negociações' }

interface NegotiationsSearchParams {
  q?: string
  status?: string
  seller?: string
  page?: string
}

export default async function NegotiationsPage({
  searchParams,
}: {
  searchParams: Promise<NegotiationsSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Negociações" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined
  const isAdmin = role === 'admin'

  if (!companyId) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Negociações</h1>
        <EmptyState
          title="Empresa não configurada"
          description="Seu usuário não está associado a uma empresa."
        />
      </div>
    )
  }

  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)

  const [dealsPage, metrics, sellers] = await Promise.all([
    getNegotiations({
      companyId,
      q: params.q,
      status: params.status as NegotiationStatus | undefined,
      sellerId: isAdmin ? params.seller : user.id,
      page,
    }).catch(() => ({ negotiations: [], total: 0, page: 1, pageSize: 25, totalPages: 0 })),
    getNegotiationMetrics(companyId).catch(() => ({
      open: 0,
      pendingApproval: 0,
      approved: 0,
      closed: 0,
      lost: 0,
    })),
    isAdmin ? getCompanySellers(companyId).catch(() => []) : Promise.resolve([]),
  ])

  const hasFilters = !!(params.q || params.status || params.seller)

  const openCount = metrics.open
  const pendingApprovalCount = metrics.pendingApproval
  const approvedCount = metrics.approved

  const dealSubMessage =
    pendingApprovalCount > 0
      ? `${pendingApprovalCount} proposta${pendingApprovalCount !== 1 ? 's' : ''} aguardando aprovação — desbloqueie para fechar.`
      : approvedCount > 0
      ? `${approvedCount} negociação${approvedCount !== 1 ? 'ões' : ''} aprovada${approvedCount !== 1 ? 's' : ''} — acione o cliente agora.`
      : openCount > 0
      ? `${openCount} negociação${openCount !== 1 ? 'ões' : ''} em andamento.`
      : dealsPage.total > 0
      ? `${dealsPage.total} negociação${dealsPage.total !== 1 ? 'ões' : ''} registrada${dealsPage.total !== 1 ? 's' : ''}.`
      : null

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="font-black"
            style={{
              fontSize: 22,
              color: 'var(--lux-t-900)',
              fontFamily: 'Archivo, sans-serif',
              letterSpacing: '-.01em',
            }}
          >
            Negociações
          </h1>
          {dealSubMessage && (
            <p
              className="mt-0.5 text-sm"
              style={{
                color: pendingApprovalCount > 0
                  ? 'var(--lux-amber)'
                  : approvedCount > 0
                  ? 'var(--lux-gold-soft)'
                  : 'var(--lux-t-500)',
                fontWeight: pendingApprovalCount > 0 || approvedCount > 0 ? 600 : 400,
              }}
            >
              {dealSubMessage}
            </p>
          )}
        </div>
        <DealFormDialog sellers={sellers} currentUserId={user.id} isAdmin={isAdmin} />
      </div>

      {/* Metrics */}
      <DealDashboard metrics={metrics} />

      {/* Filters */}
      <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
        <DealFilters sellers={sellers} isAdmin={isAdmin} />
      </Suspense>

      {/* Results */}
      {dealsPage.negotiations.length === 0 ? (
        <EmptyState
          icon={<Handshake className="h-6 w-6" />}
          title={hasFilters ? 'Nenhuma negociação encontrada' : 'Nenhuma negociação cadastrada'}
          description={
            hasFilters
              ? 'Tente ajustar os filtros de busca.'
              : 'Crie a primeira negociação.'
          }
        />
      ) : (
        <>
          <DealTable deals={dealsPage.negotiations} isAdmin={isAdmin} />

          <Suspense>
            <Pagination
              total={dealsPage.total}
              page={dealsPage.page}
              pageSize={dealsPage.pageSize}
              totalPages={dealsPage.totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  )
}
