import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getPipelineReport } from '@/queries/reports/pipeline-report'
import { ReportKpiCard } from '@/components/reports/report-kpi-card'
import { BarChartClient } from '@/components/reports/charts-client'
import { ReportEmptyState } from '@/components/reports/report-empty-state'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Pipeline | Relatórios' }

export default async function PipelineReportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(ROUTES.LOGIN)

  const companyId = user.app_metadata?.company_id as string | undefined
  if (!companyId) redirect(ROUTES.DASHBOARD)

  const report = await getPipelineReport(companyId)
  const isEmpty = report.kpis.activeLeads + report.kpis.wonLeads + report.kpis.lostLeads === 0

  return (
    <div className="space-y-6">
      <div
        className="rounded-xl border px-4 py-3 text-xs"
        style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', color: 'var(--lux-t-400)' }}
      >
        Relatório de Pipeline reflete o estado atual do funil (sem filtro de data).
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ReportKpiCard title="Leads Ativos" value={report.kpis.activeLeads} color="blue" />
        <ReportKpiCard title="Leads Ganhos" value={report.kpis.wonLeads} color="green" />
        <ReportKpiCard title="Leads Perdidos" value={report.kpis.lostLeads} color="red" />
        <ReportKpiCard
          title="Taxa de Conversão"
          value={`${report.kpis.conversionRate}%`}
          color="purple"
          subtitle="ganhos ÷ total"
        />
      </div>

      {isEmpty ? (
        <ReportEmptyState title="Pipeline sem leads" description="Nenhum lead encontrado no funil." />
      ) : (
        <>
          <BarChartClient title="Distribuição por Etapa" data={report.byStage} layout="vertical" />

          {/* Stage table — luxury */}
          <div className="overflow-hidden rounded-xl border" style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}>
            <div className="border-b px-4 py-3" style={{ borderColor: 'var(--lux-border)' }}>
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
                Detalhamento por Etapa
              </h3>
            </div>
            <div className="grid grid-cols-[24px_1fr_80px_100px] gap-3 border-b px-4 py-2" style={{ borderColor: 'var(--lux-border)' }}>
              {['', 'Etapa', 'Leads', '% Total'].map((h, i) => (
                <span key={i} className={`text-[10px] font-bold uppercase ${i > 1 ? 'text-right' : ''}`} style={{ color: 'var(--lux-t-400)' }}>{h}</span>
              ))}
            </div>
            {report.stageTable.map((row, i) => (
              <div
                key={row.stage}
                className="grid grid-cols-[24px_1fr_80px_100px] gap-3 items-center border-b px-4 py-3 last:border-b-0"
                style={{ borderColor: 'var(--lux-border)', background: i % 2 === 1 ? 'rgba(255,255,255,.02)' : 'transparent' }}
              >
                <div
                  className="size-3.5 rounded-full"
                  style={{ backgroundColor: row.color ?? 'var(--lux-border)' }}
                />
                <span className="text-sm font-medium" style={{ color: 'var(--lux-t-700)' }}>{row.stage}</span>
                <span className="text-right tabular-nums text-sm" style={{ color: 'var(--lux-t-600)' }}>{row.leads}</span>
                <span className="text-right tabular-nums text-sm font-bold" style={{ color: 'var(--lux-t-600)' }}>{row.percentage}%</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
