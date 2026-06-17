import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, BarChart3 } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getLeadsReport } from '@/queries/reports/leads-report'
import { getPipelineReport } from '@/queries/reports/pipeline-report'
import { getVisitsReport } from '@/queries/reports/visits-report'
import { getNegotiationsReport } from '@/queries/reports/negotiations-report'
import { getSellersReport } from '@/queries/reports/sellers-report'
import { ReportFilters } from '@/components/reports/report-filters'
import { EmptyState } from '@/components/shared/empty-state'
import { defaultFilters } from '@/lib/report-dates'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Relatórios' }

interface PageProps {
  searchParams: Promise<{ date_from?: string; date_to?: string; seller_id?: string }>
}

const COLOR_CFG: Record<string, { value: string; bg: string; border: string }> = {
  blue:   { value: '#60a5fa', bg: 'rgba(96,165,250,.10)', border: 'rgba(96,165,250,.22)' },
  green:  { value: 'var(--lux-green)', bg: 'rgba(39,199,95,.10)', border: 'var(--lux-green-line)' },
  amber:  { value: 'var(--lux-amber)', bg: 'rgba(255,138,0,.10)', border: 'var(--lux-amber-line)' },
  purple: { value: '#a78bfa', bg: 'rgba(167,139,250,.10)', border: 'rgba(167,139,250,.22)' },
}

interface SummaryCardProps {
  title: string
  kpiValue: number | string
  kpiLabel: string
  badge?: string
  href: string
  color: keyof typeof COLOR_CFG
}

function SummaryCard({ title, kpiValue, kpiLabel, badge, href, color }: SummaryCardProps) {
  const c = COLOR_CFG[color]
  return (
    <Link href={href} className="group block">
      <div
        className="rounded-xl border p-5 transition-all"
        style={{
          background: `linear-gradient(180deg, ${c.bg}, rgba(0,0,0,0)), var(--lux-card)`,
          borderColor: c.border,
          boxShadow: 'var(--lux-shadow-sm)',
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
              {title}
            </p>
            <p className="mt-1.5 text-3xl font-black" style={{ color: c.value, lineHeight: 1 }}>
              {typeof kpiValue === 'number' ? kpiValue.toLocaleString('pt-BR') : kpiValue}
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>{kpiLabel}</p>
          </div>
          {badge && (
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold flex-shrink-0"
              style={{ background: c.bg, color: c.value, border: `1px solid ${c.border}` }}
            >
              {badge}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--lux-t-400)' }}>
          Ver relatório completo
          <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  )
}

export default async function ReportsPage({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(ROUTES.LOGIN)

  const companyId = user.app_metadata?.company_id as string | undefined
  if (!companyId) redirect(ROUTES.DASHBOARD)

  const params = await searchParams
  const def = defaultFilters()
  const filters = {
    date_from: params.date_from ?? def.date_from,
    date_to: params.date_to ?? def.date_to,
    seller_id: params.seller_id,
  }

  const [leadsReport, pipelineReport, visitsReport, negsReport, sellersReport] =
    await Promise.all([
      getLeadsReport(companyId, filters),
      getPipelineReport(companyId),
      getVisitsReport(companyId, filters),
      getNegotiationsReport(companyId, filters),
      getSellersReport(companyId, filters),
    ])

  const hasData =
    leadsReport.kpis.total > 0 ||
    visitsReport.kpis.done + visitsReport.kpis.scheduled + visitsReport.kpis.confirmed > 0 ||
    negsReport.kpis.total > 0

  return (
    <div className="space-y-6">
      <ReportFilters
        currentDateFrom={filters.date_from}
        currentDateTo={filters.date_to}
        currentSellerId={filters.seller_id}
      />

      {!hasData && (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="Nenhum dado disponível"
          description="Crie leads, visitas e negociações para visualizar os relatórios no período selecionado."
        />
      )}

      {hasData && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            title="Leads"
            kpiValue={leadsReport.kpis.total}
            kpiLabel={`${leadsReport.kpis.convertido} convertidos · ${leadsReport.kpis.conversionRate}% taxa`}
            badge={`+${leadsReport.kpis.novo} novos`}
            href="/reports/leads"
            color="blue"
          />
          <SummaryCard
            title="Pipeline"
            kpiValue={pipelineReport.kpis.activeLeads}
            kpiLabel={`${pipelineReport.kpis.wonLeads} ganhos · ${pipelineReport.kpis.conversionRate}% conversão`}
            href="/reports/pipeline"
            color="green"
          />
          <SummaryCard
            title="Visitas"
            kpiValue={visitsReport.kpis.done}
            kpiLabel={`de ${visitsReport.kpis.scheduled + visitsReport.kpis.confirmed + visitsReport.kpis.done} agendadas · ${visitsReport.kpis.showRate}% realizadas`}
            href="/reports/visits"
            color="amber"
          />
          <SummaryCard
            title="Negociações"
            kpiValue={negsReport.kpis.total}
            kpiLabel={`${negsReport.kpis.approved} fechadas · ${negsReport.kpis.approvalRate}% taxa`}
            href="/reports/negotiations"
            color="purple"
          />
          <SummaryCard
            title="Vendedores"
            kpiValue={sellersReport.kpis.totalSellers}
            kpiLabel={`Conversão média: ${sellersReport.kpis.avgConversion}%`}
            href="/reports/sellers"
            color="blue"
          />
        </div>
      )}
    </div>
  )
}
