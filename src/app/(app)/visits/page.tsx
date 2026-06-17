import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CalendarDays } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getVisits, getVisitMetrics } from '@/queries/visits'
import { getCompanySellers } from '@/queries/leads'
import { Button } from '@/components/ui/button'
import { VisitDashboard } from '@/components/visits/visit-dashboard'
import { VisitFilters } from '@/components/visits/visit-filters'
import { VisitTable } from '@/components/visits/visit-table'
import { VisitFormDialog } from '@/components/visits/visit-form-dialog'
import { Pagination } from '@/components/shared/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'
import type { VisitStatus } from '@/types'

export const metadata: Metadata = { title: 'Visitas' }

interface VisitsSearchParams {
  q?: string
  status?: string
  seller?: string
  from?: string
  to?: string
  page?: string
}

export default async function VisitsPage({
  searchParams,
}: {
  searchParams: Promise<VisitsSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Visitas" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined

  if (!companyId) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Visitas</h1>
        <EmptyState
          title="Empresa não configurada"
          description="Seu usuário não está associado a uma empresa."
        />
      </div>
    )
  }

  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)

  const [visitsPage, metrics, sellers] = await Promise.all([
    getVisits({
      companyId,
      q: params.q,
      status: params.status as VisitStatus | undefined,
      sellerId: params.seller,
      dateFrom: params.from,
      dateTo: params.to,
      page,
    }).catch(() => ({ visits: [], total: 0, page: 1, pageSize: 25, totalPages: 0 })),
    getVisitMetrics(companyId).catch(() => ({
      todayScheduled: 0,
      confirmed: 0,
      done: 0,
      noShow: 0,
      cancelled: 0,
    })),
    getCompanySellers(companyId).catch(() => []),
  ])

  const hasFilters = !!(params.q || params.status || params.seller || params.from || params.to)

  const todayScheduled = metrics.todayScheduled
  const noShowCount = metrics.noShow
  const unconfirmedToday = todayScheduled - metrics.confirmed

  const visitSubMessage =
    noShowCount > 0
      ? `${noShowCount} cliente${noShowCount !== 1 ? 's' : ''} cancelou visita. Reagende imediatamente.`
      : unconfirmedToday > 0
      ? `${unconfirmedToday} visita${unconfirmedToday !== 1 ? 's' : ''} de hoje ainda não confirmada${unconfirmedToday !== 1 ? 's' : ''} — confirme agora.`
      : todayScheduled > 0
      ? `${todayScheduled} visita${todayScheduled !== 1 ? 's' : ''} agendada${todayScheduled !== 1 ? 's' : ''} para hoje. Tudo confirmado.`
      : visitsPage.total > 0
      ? `${visitsPage.total} visita${visitsPage.total !== 1 ? 's' : ''} registrada${visitsPage.total !== 1 ? 's' : ''}.`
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
            Agenda de Visitas
          </h1>
          {visitSubMessage && (
            <p
              className="mt-0.5 text-sm"
              style={{
                color: noShowCount > 0
                  ? 'var(--lux-red)'
                  : unconfirmedToday > 0
                  ? 'var(--lux-amber)'
                  : 'var(--lux-t-500)',
                fontWeight: noShowCount > 0 || unconfirmedToday > 0 ? 600 : 400,
              }}
            >
              {visitSubMessage}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/visits/calendar">
              <CalendarDays className="mr-2 h-4 w-4" />
              Calendário
            </Link>
          </Button>
          <VisitFormDialog sellers={sellers} />
        </div>
      </div>

      {/* Metrics */}
      <VisitDashboard metrics={metrics} />

      {/* Filters */}
      <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-muted" />}>
        <VisitFilters sellers={sellers} />
      </Suspense>

      {/* Results */}
      {visitsPage.visits.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title={hasFilters ? 'Nenhuma visita encontrada' : 'Nenhuma visita agendada'}
          description={
            hasFilters
              ? 'Tente ajustar os filtros de busca.'
              : 'Agende a primeira visita da sua empresa.'
          }
        />
      ) : (
        <>
          <VisitTable visits={visitsPage.visits} />

          <Suspense>
            <Pagination
              total={visitsPage.total}
              page={visitsPage.page}
              pageSize={visitsPage.pageSize}
              totalPages={visitsPage.totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  )
}
