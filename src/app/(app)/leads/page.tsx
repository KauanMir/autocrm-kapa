import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Plus, Users, AlertCircle } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getLeads } from '@/queries/leads'
import { Button } from '@/components/ui/button'
import { LeadFilters } from '@/components/leads/lead-filters'
import { LeadTable } from '@/components/leads/lead-table'
import { Pagination } from '@/components/shared/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'
import type { LeadStatus } from '@/types'
import type { LeadOrigin } from '@/types/leads'

export const metadata: Metadata = { title: 'Leads' }

// ---------------------------------------------------------------------------
// Search params type
// ---------------------------------------------------------------------------

interface LeadsSearchParams {
  q?: string
  status?: string
  origin?: string
  assigned_to?: string
  page?: string
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<LeadsSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Leads" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined
  if (!companyId) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--lux-txt-hi)' }}>
          Leads
        </h1>
        <EmptyState
          title="Empresa não configurada"
          description="Seu usuário não está associado a uma empresa."
        />
      </div>
    )
  }

  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)

  let leadsPage
  try {
    leadsPage = await getLeads({
      companyId,
      q: params.q,
      status: params.status as LeadStatus | undefined,
      origin: params.origin as LeadOrigin | undefined,
      assignedTo: params.assigned_to,
      page,
    })
  } catch {
    leadsPage = { leads: [], total: 0, page: 1, pageSize: 25, totalPages: 0 }
  }

  const hasFilters = !!(params.q || params.status || params.origin || params.assigned_to)

  // Count dormant leads for the alert header indicator
  const ACTIVE = new Set(['novo', 'qualificado', 'em_negociacao'])
  const dormantCount = leadsPage.leads.filter((lead) => {
    if (!ACTIVE.has(lead.status)) return false
    if (!lead.last_activity_at) return true
    const days = Math.floor(
      (Date.now() - new Date(lead.last_activity_at).getTime()) / (1000 * 60 * 60 * 24)
    )
    return days >= 3
  }).length

  return (
    <div className="space-y-5">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--lux-txt-hi)' }}
          >
            Leads
          </h1>
          <div className="mt-1 flex items-center gap-3">
            {leadsPage.total > 0 && (
              <p className="text-sm" style={{ color: 'var(--lux-t-500)' }}>
                {leadsPage.total} lead{leadsPage.total !== 1 ? 's' : ''}
              </p>
            )}
            {dormantCount > 0 && (
              <div className="flex items-center gap-1.5 rounded-full border px-2.5 py-0.5"
                style={{
                  backgroundColor: 'rgba(255,46,46,0.10)',
                  borderColor: 'rgba(255,46,46,0.30)',
                  color: 'var(--lux-urgent)',
                }}
              >
                <AlertCircle className="h-3 w-3" />
                <span className="text-xs font-semibold">
                  {dormantCount} sem contato
                </span>
              </div>
            )}
          </div>
        </div>

        <Button
          asChild
          style={{
            background: 'linear-gradient(135deg, #D4AF37 0%, #A9831F 100%)',
            color: '#060606',
            borderColor: 'transparent',
          }}
          className="gap-2 font-semibold hover:opacity-90 transition-opacity"
        >
          <Link href="/leads/new">
            <Plus className="h-4 w-4" />
            Novo Lead
          </Link>
        </Button>
      </div>

      {/* ── Filters ───────────────────────────────────────────────────── */}
      <Suspense fallback={<div className="h-10 animate-pulse rounded-md bg-white/5" />}>
        <LeadFilters />
      </Suspense>

      {/* ── Results ───────────────────────────────────────────────────── */}
      {leadsPage.leads.length === 0 ? (
        <div
          style={{
            background: 'linear-gradient(180deg, var(--lux-surface) 0%, #0f0f11 100%)',
            border: '1px solid var(--lux-line)',
          }}
          className="rounded-xl"
        >
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title={hasFilters ? 'Nenhum lead encontrado' : 'Nenhum lead cadastrado'}
            description={
              hasFilters
                ? 'Tente ajustar os filtros de busca.'
                : 'Crie o primeiro lead da sua empresa.'
            }
            action={
              !hasFilters
                ? { label: 'Criar primeiro lead', href: '/leads/new' }
                : undefined
            }
          />
        </div>
      ) : (
        <>
          <LeadTable leads={leadsPage.leads} />

          <Suspense>
            <Pagination
              total={leadsPage.total}
              page={leadsPage.page}
              pageSize={leadsPage.pageSize}
              totalPages={leadsPage.totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  )
}
