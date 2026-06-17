import { createClient } from '@/lib/supabase/server'
import { getTodayDateString } from '@/lib/utils'
import type {
  AdminDashboardData,
  AgendaItem,
  FunnelStageData,
  OverdueTaskItem,
  RecentLeadItem,
  SellerDashboardData,
  SellerRankingRow,
  SdrDashboardData,
  SuperAdminDashboardData,
  UnassignedLeadItem,
} from '@/types/dashboard'

// ---------------------------------------------------------------------------
// Date range helpers
// ---------------------------------------------------------------------------

function todayRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(start.getTime() + 86_400_000)
  return { start: start.toISOString(), end: end.toISOString() }
}

function yesterdayRange() {
  const { start: todayStart } = todayRange()
  const end = todayStart
  const start = new Date(new Date(todayStart).getTime() - 86_400_000).toISOString()
  return { start, end }
}

function thisWeekRange() {
  const now = new Date()
  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  monday.setHours(0, 0, 0, 0)
  const nextMonday = new Date(monday.getTime() + 7 * 86_400_000)
  return { start: monday.toISOString(), end: nextMonday.toISOString() }
}

function todaySameLastWeekRange() {
  const { start: todayStart } = todayRange()
  const start = new Date(new Date(todayStart).getTime() - 7 * 86_400_000).toISOString()
  const end = new Date(new Date(start).getTime() + 86_400_000).toISOString()
  return { start, end }
}

function thisMonthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return { start: start.toISOString(), end: end.toISOString() }
}

// ---------------------------------------------------------------------------
// Visit status → label
// ---------------------------------------------------------------------------

const VISIT_STATUS_LABEL: Record<string, string> = {
  agendada: 'Agendada',
  confirmada: 'Confirmada',
  realizada: 'Realizada',
  nao_compareceu: 'Não compareceu',
  cancelada: 'Cancelada',
  reagendada: 'Reagendada',
}

const TASK_STATUS_LABEL: Record<string, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  cancelada: 'Cancelada',
  atrasada: 'Atrasada',
}

// ---------------------------------------------------------------------------
// ADMIN DASHBOARD
// ---------------------------------------------------------------------------

export async function getAdminDashboardData(
  companyId: string
): Promise<AdminDashboardData> {
  const supabase = await createClient()
  const today = todayRange()
  const yesterday = yesterdayRange()
  const todayLastWeek = todaySameLastWeekRange()
  const todayStr = getTodayDateString()

  const newTodayRes = await supabase.from('leads').select('id', { count: 'exact', head: true }).eq('company_id', companyId).is('deleted_at', null).gte('created_at', today.start).lt('created_at', today.end)
  const newYesterdayRes = await supabase.from('leads').select('id', { count: 'exact', head: true }).eq('company_id', companyId).is('deleted_at', null).gte('created_at', yesterday.start).lt('created_at', yesterday.end)
  const activeTotalRes = await supabase.from('leads').select('id', { count: 'exact', head: true }).eq('company_id', companyId).is('deleted_at', null).not('status', 'in', '(convertido,perdido)')
  const visitsTodayRes = await supabase.from('visits').select('id', { count: 'exact', head: true }).eq('company_id', companyId).in('status', ['agendada', 'confirmada']).gte('scheduled_at', today.start).lt('scheduled_at', today.end)
  const visitsTodayLastWeekRes = await supabase.from('visits').select('id', { count: 'exact', head: true }).eq('company_id', companyId).in('status', ['agendada', 'confirmada', 'realizada']).gte('scheduled_at', todayLastWeek.start).lt('scheduled_at', todayLastWeek.end)
  const openNegsRes = await supabase.from('negotiations').select('id', { count: 'exact', head: true }).eq('company_id', companyId).in('status', ['aberta', 'aguardando_aprovacao', 'aprovada'])
  const stagesRes = await supabase.from('pipeline_stages').select('id, name, color, position').eq('company_id', companyId).order('position')
  const sellersRes = await supabase.from('profiles').select('id, full_name, avatar_url').eq('company_id', companyId).in('role', ['seller', 'admin']).eq('is_active', true).order('full_name')
  const overdueRes = await supabase.from('tasks').select('id, title, due_date, lead:leads!tasks_lead_id_fkey(name), assignee:profiles!tasks_assigned_to_fkey(full_name, avatar_url)').eq('company_id', companyId).in('status', ['pendente', 'em_andamento', 'atrasada']).not('due_date', 'is', null).lt('due_date', todayStr).order('due_date', { ascending: true }).limit(5)

  // Funnel: 1 query → group in JS (eliminates N queries per stage)
  const stages = stagesRes.data ?? []
  const funnel: FunnelStageData[] = []
  if (stages.length > 0) {
    const funnelRes = await supabase
      .from('leads')
      .select('current_stage_id')
      .eq('company_id', companyId)
      .in('current_stage_id', stages.map((s) => s.id))
      .is('deleted_at', null)

    const stageCountMap: Record<string, number> = {}
    for (const r of (funnelRes.data ?? []) as { current_stage_id: string }[]) {
      if (r.current_stage_id) {
        stageCountMap[r.current_stage_id] = (stageCountMap[r.current_stage_id] ?? 0) + 1
      }
    }
    funnel.push(
      ...stages.map((stage) => ({
        id: stage.id,
        name: stage.name,
        color: stage.color ?? '#3B82F6',
        position: stage.position,
        leadCount: stageCountMap[stage.id] ?? 0,
      }))
    )
  }

  // Seller ranking: 3 queries total (instead of 3×N) → group in JS
  const sellers = sellersRes.data ?? []
  const ranking: SellerRankingRow[] = []
  if (sellers.length > 0) {
    const sellerIds = sellers.map((s) => s.id)
    const [leadsAgg, visitsAgg, negsAgg] = await Promise.all([
      supabase
        .from('leads')
        .select('assigned_to')
        .eq('company_id', companyId)
        .in('assigned_to', sellerIds)
        .is('deleted_at', null),
      supabase
        .from('visits')
        .select('seller_id')
        .eq('company_id', companyId)
        .in('seller_id', sellerIds)
        .eq('status', 'realizada'),
      supabase
        .from('negotiations')
        .select('seller_id')
        .eq('company_id', companyId)
        .in('seller_id', sellerIds)
        .not('status', 'in', '(perdida,fechada)'),
    ])

    const leadsMap: Record<string, number> = {}
    for (const r of (leadsAgg.data ?? []) as { assigned_to: string }[]) {
      if (r.assigned_to) leadsMap[r.assigned_to] = (leadsMap[r.assigned_to] ?? 0) + 1
    }
    const visitsMap: Record<string, number> = {}
    for (const r of (visitsAgg.data ?? []) as { seller_id: string }[]) {
      if (r.seller_id) visitsMap[r.seller_id] = (visitsMap[r.seller_id] ?? 0) + 1
    }
    const negsMap: Record<string, number> = {}
    for (const r of (negsAgg.data ?? []) as { seller_id: string }[]) {
      if (r.seller_id) negsMap[r.seller_id] = (negsMap[r.seller_id] ?? 0) + 1
    }

    ranking.push(
      ...sellers
        .map((seller) => ({
          id: seller.id,
          fullName: seller.full_name,
          avatarUrl: seller.avatar_url,
          leadsCount: leadsMap[seller.id] ?? 0,
          visitsDone: visitsMap[seller.id] ?? 0,
          openNegotiations: negsMap[seller.id] ?? 0,
        }))
        .sort((a, b) => {
          const scoreA = a.leadsCount + a.visitsDone * 2 + a.openNegotiations
          const scoreB = b.leadsCount + b.visitsDone * 2 + b.openNegotiations
          return scoreB - scoreA
        })
        .slice(0, 5)
    )
  }

  // Overdue tasks
  type RawOverdue = {
    id: string
    title: string
    due_date: string
    lead: { name: string } | null
    assignee: { full_name: string; avatar_url: string | null } | null
  }

  const overdueTasks: OverdueTaskItem[] = (
    (overdueRes.data ?? []) as unknown as RawOverdue[]
  ).map((task) => {
    const diffMs =
      new Date(todayStr).getTime() - new Date(task.due_date).getTime()
    return {
      id: task.id,
      title: task.title,
      dueDate: task.due_date,
      daysOverdue: Math.max(1, Math.floor(diffMs / 86_400_000)),
      leadName: task.lead?.name ?? null,
      assigneeName: task.assignee?.full_name ?? 'Usuário',
      assigneeAvatar: task.assignee?.avatar_url ?? null,
    }
  })

  return {
    kpis: {
      newLeadsToday: newTodayRes.count ?? 0,
      newLeadsYesterday: newYesterdayRes.count ?? 0,
      activeLeadsTotal: activeTotalRes.count ?? 0,
      visitsToday: visitsTodayRes.count ?? 0,
      visitsTodayLastWeek: visitsTodayLastWeekRes.count ?? 0,
      openNegotiations: openNegsRes.count ?? 0,
    },
    funnel,
    ranking,
    overdueTasks,
  }
}

// ---------------------------------------------------------------------------
// SELLER DASHBOARD
// ---------------------------------------------------------------------------

export async function getSellerDashboardData(
  userId: string,
  companyId: string
): Promise<SellerDashboardData> {
  const supabase = await createClient()
  const today = todayRange()
  const thisWeek = thisWeekRange()
  const todayStr = getTodayDateString()

  const [activeLeadsRes, visitsWeekRes, openNegsRes, pendingTasksRes, visitsTodayRes, tasksTodayRes, recentLeadsRes] =
    await Promise.all([
      supabase
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', companyId)
        .eq('assigned_to', userId)
        .is('deleted_at', null)
        .not('status', 'in', '(convertido,perdido)'),

      supabase
        .from('visits')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', companyId)
        .eq('seller_id', userId)
        .gte('scheduled_at', thisWeek.start)
        .lt('scheduled_at', thisWeek.end),

      supabase
        .from('negotiations')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', companyId)
        .eq('seller_id', userId)
        .in('status', ['aberta', 'aguardando_aprovacao', 'aprovada']),

      supabase
        .from('tasks')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', companyId)
        .eq('assigned_to', userId)
        .in('status', ['pendente', 'em_andamento', 'atrasada']),

      // Today's visits for agenda
      supabase
        .from('visits')
        .select('id, scheduled_at, status, lead:leads!visits_lead_id_fkey(id, name)')
        .eq('company_id', companyId)
        .eq('seller_id', userId)
        .gte('scheduled_at', today.start)
        .lt('scheduled_at', today.end)
        .not('status', 'in', '(cancelada,reagendada)')
        .order('scheduled_at'),

      // Today's tasks for agenda
      supabase
        .from('tasks')
        .select('id, due_time, status, title, lead:leads!tasks_lead_id_fkey(id, name)')
        .eq('company_id', companyId)
        .eq('assigned_to', userId)
        .eq('due_date', todayStr)
        .not('status', 'in', '(concluida,cancelada)')
        .order('due_time', { ascending: true, nullsFirst: true }),

      // Recent leads
      supabase
        .from('leads')
        .select('id, name, interest_vehicle, status, updated_at')
        .eq('company_id', companyId)
        .eq('assigned_to', userId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .limit(5),
    ])

  // Build agenda: merge visits + tasks, sort by time
  type RawVisit = {
    id: string
    scheduled_at: string
    status: string
    lead: { id: string; name: string } | null
  }
  type RawTask = {
    id: string
    due_time: string | null
    status: string
    title: string
    lead: { id: string; name: string } | null
  }

  const visitItems: AgendaItem[] = (
    (visitsTodayRes.data ?? []) as unknown as RawVisit[]
  ).map((v) => {
    const dt = new Date(v.scheduled_at)
    const time = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
    return {
      id: v.id,
      type: 'visit',
      time,
      title: v.lead?.name ?? 'Visita',
      leadName: null,
      status: v.status,
      statusLabel: VISIT_STATUS_LABEL[v.status] ?? v.status,
      href: `/visits/${v.id}`,
    }
  })

  const taskItems: AgendaItem[] = (
    (tasksTodayRes.data ?? []) as unknown as RawTask[]
  ).map((t) => ({
    id: t.id,
    type: 'task',
    time: t.due_time ? t.due_time.substring(0, 5) : null,
    title: t.title,
    leadName: t.lead?.name ?? null,
    status: t.status,
    statusLabel: TASK_STATUS_LABEL[t.status] ?? t.status,
    href: `/tasks/${t.id}`,
  }))

  const agenda = [...visitItems, ...taskItems].sort((a, b) => {
    if (!a.time && !b.time) return 0
    if (!a.time) return 1
    if (!b.time) return -1
    return a.time.localeCompare(b.time)
  })

  type RawLead = {
    id: string
    name: string
    interest_vehicle: string | null
    status: string
    updated_at: string
  }

  const recentLeads: RecentLeadItem[] = (
    (recentLeadsRes.data ?? []) as unknown as RawLead[]
  ).map((l) => ({
    id: l.id,
    name: l.name,
    interestVehicle: l.interest_vehicle,
    status: l.status,
    updatedAt: l.updated_at,
  }))

  return {
    kpis: {
      myActiveLeads: activeLeadsRes.count ?? 0,
      myVisitsThisWeek: visitsWeekRes.count ?? 0,
      myOpenNegotiations: openNegsRes.count ?? 0,
      myPendingTasks: pendingTasksRes.count ?? 0,
    },
    agenda,
    recentLeads,
  }
}

// ---------------------------------------------------------------------------
// SDR DASHBOARD
// ---------------------------------------------------------------------------

export async function getSdrDashboardData(
  userId: string,
  companyId: string
): Promise<SdrDashboardData> {
  const supabase = await createClient()
  const thisWeek = thisWeekRange()
  const todayStr = getTodayDateString()

  const [
    unassignedRes,
    pendingTasksRes,
    upcomingVisitsRes,
    qualifiedThisWeekRes,
    tasksTodayRes,
    unassignedLeadsRes,
  ] = await Promise.all([
    // Leads without seller assigned
    supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .is('assigned_to', null)
      .is('deleted_at', null)
      .not('status', 'in', '(convertido,perdido)'),

    // My pending tasks
    supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('assigned_to', userId)
      .in('status', ['pendente', 'em_andamento', 'atrasada']),

    // Visits I scheduled this week
    supabase
      .from('visits')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('scheduled_by', userId)
      .gte('scheduled_at', thisWeek.start)
      .lt('scheduled_at', thisWeek.end)
      .not('status', 'in', '(cancelada,reagendada)'),

    // Leads qualified this week
    supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('status', 'qualificado')
      .gte('updated_at', thisWeek.start)
      .lt('updated_at', thisWeek.end)
      .is('deleted_at', null),

    // Today's tasks
    supabase
      .from('tasks')
      .select('id, due_time, status, title, lead:leads!tasks_lead_id_fkey(id, name)')
      .eq('company_id', companyId)
      .eq('assigned_to', userId)
      .eq('due_date', todayStr)
      .not('status', 'in', '(concluida,cancelada)')
      .order('due_time', { ascending: true, nullsFirst: true })
      .limit(8),

    // Unassigned leads (queue)
    supabase
      .from('leads')
      .select('id, name, phone, origin, created_at')
      .eq('company_id', companyId)
      .is('assigned_to', null)
      .is('deleted_at', null)
      .not('status', 'in', '(convertido,perdido)')
      .order('created_at', { ascending: true })
      .limit(5),
  ])

  type RawTask = {
    id: string
    due_time: string | null
    status: string
    title: string
    lead: { id: string; name: string } | null
  }

  const todayTasks: AgendaItem[] = (
    (tasksTodayRes.data ?? []) as unknown as RawTask[]
  ).map((t) => ({
    id: t.id,
    type: 'task',
    time: t.due_time ? t.due_time.substring(0, 5) : null,
    title: t.title,
    leadName: t.lead?.name ?? null,
    status: t.status,
    statusLabel: TASK_STATUS_LABEL[t.status] ?? t.status,
    href: `/tasks/${t.id}`,
  }))

  type RawUnassigned = {
    id: string
    name: string
    phone: string
    origin: string | null
    created_at: string
  }

  const unassignedLeads: UnassignedLeadItem[] = (
    (unassignedLeadsRes.data ?? []) as unknown as RawUnassigned[]
  ).map((l) => ({
    id: l.id,
    name: l.name,
    phone: l.phone,
    origin: l.origin,
    createdAt: l.created_at,
  }))

  return {
    kpis: {
      unassignedLeadsCount: unassignedRes.count ?? 0,
      myPendingTasks: pendingTasksRes.count ?? 0,
      myUpcomingVisits: upcomingVisitsRes.count ?? 0,
      qualifiedThisWeek: qualifiedThisWeekRes.count ?? 0,
    },
    todayTasks,
    unassignedLeads,
  }
}

// ---------------------------------------------------------------------------
// SUPER ADMIN DASHBOARD
// ---------------------------------------------------------------------------

export async function getSuperAdminDashboardData(): Promise<SuperAdminDashboardData> {
  const supabase = await createClient()
  const thisMonth = thisMonthRange()

  const [companiesRes, usersRes, leadsRes, newCompaniesRes] = await Promise.all([
    supabase
      .from('companies')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true)
      .is('deleted_at', null),

    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),

    supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null),

    supabase
      .from('companies')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', thisMonth.start)
      .lt('created_at', thisMonth.end),
  ])

  return {
    kpis: {
      activeCompanies: companiesRes.count ?? 0,
      activeUsers: usersRes.count ?? 0,
      totalLeads: leadsRes.count ?? 0,
      newCompaniesThisMonth: newCompaniesRes.count ?? 0,
    },
  }
}
