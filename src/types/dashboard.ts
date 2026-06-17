// =============================================================================
// AutoCRM — Dashboard TypeScript Types
// =============================================================================

export interface FunnelStageData {
  id: string
  name: string
  color: string
  position: number
  leadCount: number
}

export interface SellerRankingRow {
  id: string
  fullName: string
  avatarUrl: string | null
  leadsCount: number
  visitsDone: number
  openNegotiations: number
}

export interface AgendaItem {
  id: string
  type: 'visit' | 'task'
  time: string | null       // "HH:MM" or null (tasks without due_time)
  title: string             // lead name for visits, task title for tasks
  leadName: string | null   // for tasks that have a linked lead
  status: string
  statusLabel: string
  href: string
}

export interface OverdueTaskItem {
  id: string
  title: string
  dueDate: string
  daysOverdue: number
  leadName: string | null
  assigneeName: string
  assigneeAvatar: string | null
}

export interface RecentLeadItem {
  id: string
  name: string
  interestVehicle: string | null
  status: string
  updatedAt: string
}

export interface UnassignedLeadItem {
  id: string
  name: string
  phone: string
  origin: string | null
  createdAt: string
}

// ---------------------------------------------------------------------------
// Role-specific dashboard payloads
// ---------------------------------------------------------------------------

export interface AdminDashboardData {
  kpis: {
    newLeadsToday: number
    newLeadsYesterday: number
    activeLeadsTotal: number
    visitsToday: number
    visitsTodayLastWeek: number
    openNegotiations: number
  }
  funnel: FunnelStageData[]
  ranking: SellerRankingRow[]
  overdueTasks: OverdueTaskItem[]
}

export interface SellerDashboardData {
  kpis: {
    myActiveLeads: number
    myVisitsThisWeek: number
    myOpenNegotiations: number
    myPendingTasks: number
  }
  agenda: AgendaItem[]
  recentLeads: RecentLeadItem[]
}

export interface SdrDashboardData {
  kpis: {
    unassignedLeadsCount: number
    myPendingTasks: number
    myUpcomingVisits: number
    qualifiedThisWeek: number
  }
  todayTasks: AgendaItem[]
  unassignedLeads: UnassignedLeadItem[]
}

export interface SuperAdminDashboardData {
  kpis: {
    activeCompanies: number
    activeUsers: number
    totalLeads: number
    newCompaniesThisMonth: number
  }
}
