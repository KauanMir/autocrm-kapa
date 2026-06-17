import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getSellersReport } from '@/queries/reports/sellers-report'
import { ReportFilters } from '@/components/reports/report-filters'
import { ReportKpiCard } from '@/components/reports/report-kpi-card'
import { BarChartClient } from '@/components/reports/charts-client'
import { SellerRanking } from '@/components/reports/seller-ranking'
import { ReportEmptyState } from '@/components/reports/report-empty-state'
import { defaultFilters } from '@/lib/report-dates'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Vendedores | Relatórios' }

interface PageProps {
  searchParams: Promise<{ date_from?: string; date_to?: string }>
}

export default async function SellersReportPage({ searchParams }: PageProps) {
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
  }

  const report = await getSellersReport(companyId, filters)
  const isEmpty = report.kpis.totalSellers === 0

  // Chart: conversion rate by seller
  const conversionChart = report.sellers.map((s) => ({
    label: s.name.split(' ')[0],
    value: s.conversionRate,
    color: '#6366f1',
  }))

  return (
    <div className="space-y-6">
      <ReportFilters
        currentDateFrom={filters.date_from}
        currentDateTo={filters.date_to}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ReportKpiCard title="Vendedores Ativos" value={report.kpis.totalSellers} color="blue" />
        <ReportKpiCard title="Média de Leads" value={report.kpis.avgLeads} subtitle="por vendedor" />
        <ReportKpiCard title="Média de Visitas" value={report.kpis.avgVisits} subtitle="por vendedor" />
        <ReportKpiCard
          title="Conversão Média"
          value={`${report.kpis.avgConversion}%`}
          color="purple"
        />
      </div>

      {isEmpty ? (
        <ReportEmptyState title="Nenhum vendedor encontrado" description="A empresa não possui vendedores ativos." />
      ) : (
        <>
          <BarChartClient
            title="Taxa de Conversão por Vendedor"
            data={conversionChart}
            layout="horizontal"
            valueSuffix="%"
          />
          <SellerRanking sellers={report.sellers} />
        </>
      )}
    </div>
  )
}
