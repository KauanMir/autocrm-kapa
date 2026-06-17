import type { Metadata } from 'next'

import { createClient } from '@/lib/supabase/server'
import { FunnelChartClient } from '@/components/dashboard/funnel-chart-client'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { SellerRankingTable } from '@/components/dashboard/seller-ranking-table'
import { TodayAgenda } from '@/components/dashboard/today-agenda'
import { OverdueTasksPanel } from '@/components/dashboard/overdue-tasks-panel'
import { RecentLeadsTable } from '@/components/dashboard/recent-leads-table'
import { UnassignedLeadsPanel } from '@/components/dashboard/unassigned-leads-panel'
import { CompTicker } from '@/components/dashboard/comp-ticker'
import { PodiumDisplay } from '@/components/dashboard/podium-display'
import { ConversionFunnel } from '@/components/dashboard/conversion-funnel'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { MyDisputeCard } from '@/components/dashboard/my-dispute-card'
import {
  getAdminDashboardData,
  getSellerDashboardData,
  getSdrDashboardData,
  getSuperAdminDashboardData,
} from '@/queries/dashboard'
import type { UserRole } from '@/types'


export const metadata: Metadata = {
  title: 'Dashboard',
}

// ---------------------------------------------------------------------------
// Greeting helpers (computed server-side)
// ---------------------------------------------------------------------------

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

function computeTrend(
  current: number,
  previous: number,
  label: string
): { direction: 'up' | 'down' | 'neutral'; delta: number; label: string } | null {
  if (previous === 0 && current === 0) return null
  const delta = current - previous
  return {
    direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'neutral',
    delta: Math.abs(delta),
    label,
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const role = (user?.app_metadata?.role as UserRole) ?? 'seller'
  const companyId = (user?.app_metadata?.company_id as string) ?? null
  const userId = user?.id ?? ''
  const firstName = (
    (user?.user_metadata?.full_name as string) ??
    user?.email?.split('@')[0] ??
    'Usuário'
  ).split(' ')[0]

  const greeting = getGreeting()

  // ---------------------------------------------------------------------------
  // SUPER ADMIN
  // ---------------------------------------------------------------------------
  if (role === 'super_admin') {
    const data = await getSuperAdminDashboardData()

    return (
      <div className="space-y-6">
        <Header greeting={greeting} name={firstName} subtitle="Visão geral da plataforma AutoCRM." />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Empresas Ativas"
            value={data.kpis.activeCompanies}
            iconName="building-2"
            href="/settings"
            color="blue"
            subtitle="plataforma toda"
          />
          <KpiCard
            title="Usuários Ativos"
            value={data.kpis.activeUsers}
            iconName="users"
            href="/settings"
            color="green"
            subtitle="plataforma toda"
          />
          <KpiCard
            title="Leads Totais"
            value={data.kpis.totalLeads}
            iconName="user-check"
            href="/leads"
            color="purple"
            subtitle="plataforma toda"
          />
          <KpiCard
            title="Novas Empresas"
            value={data.kpis.newCompaniesThisMonth}
            iconName="layout-dashboard"
            href="/settings"
            color="amber"
            subtitle="este mês"
          />
        </div>

        <div className="rounded-xl border border-[var(--lux-line)] lux-surface p-6 text-center text-sm text-[var(--lux-t-500)]">
          Acesse o Supabase Dashboard para gerenciar empresas e usuários da plataforma.
        </div>
      </div>
    )
  }

  // Guard: roles below require a company
  if (!companyId) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Empresa não configurada. Contate o administrador.
        </p>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // ADMIN
  // ---------------------------------------------------------------------------
  if (role === 'admin') {
    const data = await getAdminDashboardData(companyId)

    const leadsTrend = computeTrend(
      data.kpis.newLeadsToday,
      data.kpis.newLeadsYesterday,
      'vs ontem'
    )
    const visitsTrend = computeTrend(
      data.kpis.visitsToday,
      data.kpis.visitsTodayLastWeek,
      'vs semana passada'
    )

    return (
      <div className="space-y-6">
        {/* Competitive ticker */}
        {data.ranking.length > 0 && <CompTicker sellers={data.ranking} />}

        <Header
          greeting={greeting}
          name={firstName}
          subtitle={`${data.overdueTasks.length > 0 ? `${data.overdueTasks.length} tarefas atrasadas na equipe. ` : ''}Visão geral da empresa.`}
        />

        {/* KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Leads Novos Hoje"
            value={data.kpis.newLeadsToday}
            iconName="users"
            href="/leads"
            color="blue"
            trend={leadsTrend}
          />
          <KpiCard
            title="Leads Ativos"
            value={data.kpis.activeLeadsTotal}
            iconName="user-check"
            href="/leads"
            color="green"
            subtitle="em qualificação ou negociação"
          />
          <KpiCard
            title="Visitas Hoje"
            value={data.kpis.visitsToday}
            iconName="calendar-days"
            href="/visits"
            color="amber"
            trend={visitsTrend}
          />
          <KpiCard
            title="Negociações Abertas"
            value={data.kpis.openNegotiations}
            iconName="handshake"
            href="/negotiations"
            color="purple"
            subtitle="aberta, aprovada ou aguardando"
          />
        </div>

        {/* Podium + Ranking Table */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PodiumDisplay sellers={data.ranking} />
          </div>
          <SellerRankingTable sellers={data.ranking} />
        </div>

        {/* Conversion Funnel */}
        <ConversionFunnel steps={[
          { label: 'Leads Ativos',  value: data.kpis.activeLeadsTotal,  color: '#D4AF37', href: '/leads' },
          { label: 'Visitas Hoje',  value: data.kpis.visitsToday,        color: '#FFA31F', href: '/visits' },
          { label: 'Negociações',   value: data.kpis.openNegotiations,   color: '#E23744', href: '/negotiations' },
        ]} />

        {/* Funnel Chart + Overdue Tasks */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <FunnelChartClient stages={data.funnel} />
          </div>
          <OverdueTasksPanel tasks={data.overdueTasks} />
        </div>

        {/* Quick Actions */}
        <QuickActions />
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // SELLER
  // ---------------------------------------------------------------------------
  if (role === 'seller') {
    const data = await getSellerDashboardData(userId, companyId)

    const agendaCount = data.agenda.length
    const agendaSubtitle =
      agendaCount === 0
        ? 'Nada agendado para hoje'
        : `${agendaCount} ${agendaCount === 1 ? 'item' : 'itens'} hoje`

    return (
      <div className="space-y-6">
        <Header
          greeting={greeting}
          name={firstName}
          subtitle={agendaSubtitle + '.'}
        />

        {/* KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Meus Leads Ativos"
            value={data.kpis.myActiveLeads}
            iconName="users"
            href="/leads"
            color="blue"
            subtitle="em qualificação ou negociação"
          />
          <KpiCard
            title="Visitas Esta Semana"
            value={data.kpis.myVisitsThisWeek}
            iconName="calendar-days"
            href="/visits"
            color="green"
          />
          <KpiCard
            title="Negociações Abertas"
            value={data.kpis.myOpenNegotiations}
            iconName="handshake"
            href="/negotiations"
            color="amber"
          />
          <KpiCard
            title="Tarefas Pendentes"
            value={data.kpis.myPendingTasks}
            iconName="check-circle-2"
            href="/tasks"
            color={data.kpis.myPendingTasks > 0 ? 'red' : 'green'}
          />
        </div>

        {/* Agenda + Dispute Card */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TodayAgenda items={data.agenda} userName={firstName} />
          </div>
          <MyDisputeCard
            myLeads={data.kpis.myActiveLeads}
            myVisits={data.kpis.myVisitsThisWeek}
            myNegotiations={data.kpis.myOpenNegotiations}
            myPendingTasks={data.kpis.myPendingTasks}
          />
        </div>

        {/* Recent Leads */}
        <RecentLeadsTable leads={data.recentLeads} />

        {/* Quick Actions */}
        <QuickActions />
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // SDR
  // ---------------------------------------------------------------------------
  const data = await getSdrDashboardData(userId, companyId)

  return (
    <div className="space-y-6">
      <Header
        greeting={greeting}
        name={firstName}
        subtitle={
          data.kpis.unassignedLeadsCount > 0
            ? `${data.kpis.unassignedLeadsCount} ${data.kpis.unassignedLeadsCount === 1 ? 'lead aguarda' : 'leads aguardam'} atribuição.`
            : 'Fila de leads vazia.'
        }
      />

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Fila de Leads"
          value={data.kpis.unassignedLeadsCount}
          iconName="clipboard-list"
          href="/leads"
          color={data.kpis.unassignedLeadsCount > 0 ? 'amber' : 'green'}
          subtitle="aguardando atribuição"
        />
        <KpiCard
          title="Qualificados Esta Semana"
          value={data.kpis.qualifiedThisWeek}
          iconName="user-check"
          href="/leads?status=qualificado"
          color="blue"
        />
        <KpiCard
          title="Visitas Agendadas"
          value={data.kpis.myUpcomingVisits}
          iconName="calendar-days"
          href="/visits"
          color="green"
          subtitle="esta semana"
        />
        <KpiCard
          title="Tarefas Pendentes"
          value={data.kpis.myPendingTasks}
          iconName="list-todo"
          href="/tasks"
          color={data.kpis.myPendingTasks > 0 ? 'red' : 'green'}
        />
      </div>

      {/* Today Tasks + Unassigned Queue */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TodayAgenda items={data.todayTasks} userName={firstName} />
        </div>
        <UnassignedLeadsPanel leads={data.unassignedLeads} />
      </div>

      {/* Quick Actions */}
      <QuickActions />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Shared header component (inline — simple enough)
// ---------------------------------------------------------------------------

function Header({
  greeting,
  name,
  subtitle,
}: {
  greeting: string
  name: string
  subtitle: string
}) {
  return (
    <div>
      <h1 style={{
        fontFamily: 'var(--font-archivo, Archivo, system-ui)',
        fontWeight:  800,
        fontSize:    22,
        color:      'var(--lux-txt-hi)',
        lineHeight:  1.2,
      }}>
        {greeting},{' '}
        <span style={{ color: 'var(--lux-gold)' }}>{name}</span>!
      </h1>
      <p style={{
        marginTop:  4,
        fontSize:   13,
        color:     'var(--lux-t-500)',
        fontFamily:'var(--font-archivo, Archivo, system-ui)',
      }}>
        {subtitle}
      </p>
    </div>
  )
}
