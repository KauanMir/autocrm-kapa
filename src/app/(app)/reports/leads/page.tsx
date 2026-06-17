import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getLeadsReport } from '@/queries/reports/leads-report'
import { ReportFilters } from '@/components/reports/report-filters'
import { ReportKpiCard } from '@/components/reports/report-kpi-card'
import { LineChartClient, BarChartClient } from '@/components/reports/charts-client'
import { ReportEmptyState } from '@/components/reports/report-empty-state'
import { defaultFilters } from '@/lib/report-dates'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Leads | Relatórios' }

interface PageProps {
  searchParams: Promise<{ date_from?: string; date_to?: string; seller_id?: string }>
}

export default async function LeadsReportPage({ searchParams }: PageProps) {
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

  const { data: sellersData } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('company_id', companyId)
    .in('role', ['seller', 'admin'])
    .eq('is_active', true)
    .order('full_name')

  const report = await getLeadsReport(companyId, filters)
  const isEmpty = report.kpis.total === 0

  return (
    <div className="space-y-6">
      <ReportFilters
        sellers={sellersData ?? []}
        currentDateFrom={filters.date_from}
        currentDateTo={filters.date_to}
        currentSellerId={filters.seller_id}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <ReportKpiCard title="Total de Leads" value={report.kpis.total} color="blue" />
        <ReportKpiCard title="Novos" value={report.kpis.novo} />
        <ReportKpiCard title="Qualificados" value={report.kpis.qualificado} color="green" />
        <ReportKpiCard title="Perdidos" value={report.kpis.perdido} color="red" />
        <ReportKpiCard
          title="Convertidos"
          value={report.kpis.convertido}
          subtitle={`Taxa: ${report.kpis.conversionRate}%`}
          color="purple"
        />
      </div>

      {isEmpty ? (
        <ReportEmptyState />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <LineChartClient title="Leads por Dia" data={report.byDay} color="hsl(var(--primary))" />
            <BarChartClient title="Leads por Origem" data={report.byOrigin} layout="horizontal" />
          </div>

          {/* Origin table — luxury */}
          <div className="overflow-hidden rounded-xl border" style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}>
            <div className="border-b px-4 py-3" style={{ borderColor: 'var(--lux-border)' }}>
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Conversão por Origem
              </h3>
            </div>
            <div className="grid grid-cols-[1fr_80px_100px_80px] border-b px-4 py-2" style={{ borderColor: 'var(--lux-border)' }}>
              {['Origem', 'Leads', 'Convertidos', 'Taxa'].map((h, i) => (
                <span key={h} className={`text-[10px] font-bold uppercase ${i > 0 ? 'text-right' : ''}`} style={{ color: 'var(--lux-t-400)' }}>{h}</span>
              ))}
            </div>
            {report.originTable.length === 0 ? (
              <div className="py-8 text-center text-sm" style={{ color: 'var(--lux-t-400)' }}>Sem dados</div>
            ) : (
              report.originTable.map((row, i) => {
                const rateColor = row.rate >= 20 ? 'var(--lux-green)' : row.rate >= 10 ? 'var(--lux-amber)' : 'var(--lux-t-400)'
                return (
                  <div
                    key={row.origin}
                    className="grid grid-cols-[1fr_80px_100px_80px] border-b px-4 py-3 last:border-b-0"
                    style={{ borderColor: 'var(--lux-border)', background: i % 2 === 1 ? 'rgba(255,255,255,.02)' : 'transparent' }}
                  >
                    <span className="text-sm font-medium" style={{ color: 'var(--lux-t-700)' }}>{row.label}</span>
                    <span className="text-right tabular-nums text-sm" style={{ color: 'var(--lux-t-600)' }}>{row.total}</span>
                    <span className="text-right tabular-nums text-sm" style={{ color: 'var(--lux-t-600)' }}>{row.converted}</span>
                    <span className="text-right tabular-nums text-sm font-bold" style={{ color: rateColor }}>{row.rate}%</span>
                  </div>
                )
              })
            )}
          </div>
        </>
      )}
    </div>
  )
}
