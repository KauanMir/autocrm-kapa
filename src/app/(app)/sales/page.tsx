import { Suspense } from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Trophy } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getSales, getSaleMetrics } from '@/queries/sales'
import { getCompanySellers } from '@/queries/leads'
import { SaleDashboard } from '@/components/sales/sale-dashboard'
import { SaleFilters } from '@/components/sales/sale-filters'
import { SaleTable } from '@/components/sales/sale-table'
import { Pagination } from '@/components/shared/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'
import type { SaleStatus } from '@/types'

export const metadata: Metadata = { title: 'Vendas' }

interface SalesSearchParams {
  q?: string
  status?: string
  seller?: string
  page?: string
}

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<SalesSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Vendas" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined
  const isAdmin = role === 'admin'

  if (!companyId) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Vendas</h1>
        <EmptyState
          title="Empresa não configurada"
          description="Seu usuário não está associado a uma empresa."
        />
      </div>
    )
  }

  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)

  const [salesPage, metrics, sellers] = await Promise.all([
    getSales({
      companyId,
      q: params.q,
      status: params.status as SaleStatus | undefined,
      sellerId: isAdmin ? params.seller : user.id,
      page,
    }).catch(() => ({ sales: [], total: 0, page: 1, pageSize: 25, totalPages: 0 })),
    getSaleMetrics(companyId).catch(() => ({
      pendingDelivery: 0,
      delivered: 0,
      cancelled: 0,
      totalRevenue: 0,
    })),
    isAdmin ? getCompanySellers(companyId).catch(() => []) : Promise.resolve([]),
  ])

  const hasFilters = !!(params.q || params.status || params.seller)

  const pendingCount = metrics.pendingDelivery
  const deliveredCount = metrics.delivered

  const salesSubMessage =
    pendingCount > 0
      ? `${pendingCount} cliente${pendingCount !== 1 ? 's' : ''} aguardando entrega — confirme assim que o veículo for retirado.`
      : deliveredCount > 0
      ? `${deliveredCount} venda${deliveredCount !== 1 ? 's' : ''} entregue${deliveredCount !== 1 ? 's' : ''} este ciclo. Continue assim.`
      : salesPage.total > 0
      ? `${salesPage.total} venda${salesPage.total !== 1 ? 's' : ''} registrada${salesPage.total !== 1 ? 's' : ''}.`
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
            Vendas
          </h1>
          {salesSubMessage && (
            <p
              className="mt-0.5 text-sm"
              style={{
                color: pendingCount > 0 ? 'var(--lux-amber)' : 'var(--lux-t-500)',
                fontWeight: pendingCount > 0 ? 600 : 400,
              }}
            >
              {salesSubMessage}
            </p>
          )}
        </div>
      </div>

      {/* Metrics */}
      <SaleDashboard metrics={metrics} />

      {/* Filters */}
      <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
        <SaleFilters sellers={sellers} isAdmin={isAdmin} />
      </Suspense>

      {/* Results */}
      {salesPage.sales.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6" />}
          title={hasFilters ? 'Nenhuma venda encontrada' : 'Nenhuma venda registrada'}
          description={
            hasFilters
              ? 'Tente ajustar os filtros de busca.'
              : 'As vendas são criadas automaticamente ao fechar uma negociação.'
          }
        />
      ) : (
        <>
          <SaleTable sales={salesPage.sales} isAdmin={isAdmin} currentUserId={user.id} />

          <Suspense>
            <Pagination
              total={salesPage.total}
              page={salesPage.page}
              pageSize={salesPage.pageSize}
              totalPages={salesPage.totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  )
}
