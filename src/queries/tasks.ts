import { createClient } from '@/lib/supabase/server'
import { getTodayDateString, escapeLikeWildcards } from '@/lib/utils'
import type { TaskWithRelations, TaskMetrics, MyTasksGroups, TasksPage } from '@/types/tasks'
import type { TaskStatus, TaskPriority } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PAGE_SIZE = 25

const TASK_SELECT = `
  *,
  lead:leads(id, name, phone),
  assigned_profile:profiles!tasks_assigned_to_fkey(id, full_name, avatar_url),
  created_profile:profiles!tasks_created_by_fkey(id, full_name, avatar_url)
` as const

// ---------------------------------------------------------------------------
// getTasks — paginated list with filters
// ---------------------------------------------------------------------------

interface GetTasksOptions {
  companyId: string
  q?: string
  status?: TaskStatus | ''
  priority?: TaskPriority | ''
  assignedTo?: string
  leadId?: string
  dueDateFrom?: string
  dueDateTo?: string
  page?: number
  onlyMine?: boolean
  userId?: string
}

export async function getTasks(options: GetTasksOptions): Promise<TasksPage> {
  const {
    companyId,
    q,
    status,
    priority,
    assignedTo,
    leadId,
    dueDateFrom,
    dueDateTo,
    page = 1,
    onlyMine,
    userId,
  } = options

  const offset = (page - 1) * PAGE_SIZE
  const supabase = await createClient()

  let query = supabase
    .from('tasks')
    .select(TASK_SELECT, { count: 'exact' })
    .eq('company_id', companyId)
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (q) {
    const safe = escapeLikeWildcards(q.trim())
    query = query.or(`title.ilike.%${safe}%,description.ilike.%${safe}%`)
  }

  if (status) {
    query = query.eq('status', status)
  }

  if (priority) {
    query = query.eq('priority', priority)
  }

  if (assignedTo) {
    query = query.eq('assigned_to', assignedTo)
  }

  if (leadId) {
    query = query.eq('lead_id', leadId)
  }

  if (dueDateFrom) {
    query = query.gte('due_date', dueDateFrom)
  }

  if (dueDateTo) {
    query = query.lte('due_date', dueDateTo)
  }

  if (onlyMine && userId) {
    query = query.eq('assigned_to', userId)
  }

  const { data, error, count } = await query

  if (error) throw error

  const total = count ?? 0

  return {
    tasks: (data ?? []) as unknown as TaskWithRelations[],
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(total / PAGE_SIZE),
  }
}

// ---------------------------------------------------------------------------
// getTask — single task with relations
// ---------------------------------------------------------------------------

export async function getTask(id: string): Promise<TaskWithRelations | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return null

  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_SELECT)
    .eq('id', id)
    .eq('company_id', companyId)
    .single()

  if (error) return null
  return data as unknown as TaskWithRelations
}

// ---------------------------------------------------------------------------
// getTasksForLead — all tasks for a specific lead (for Lead Detail page)
// ---------------------------------------------------------------------------

export async function getTasksForLead(leadId: string): Promise<TaskWithRelations[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const companyId = user?.app_metadata?.company_id as string | null
  if (!companyId) return []

  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_SELECT)
    .eq('lead_id', leadId)
    .eq('company_id', companyId)
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (error) return []
  return data as unknown as TaskWithRelations[]
}

// ---------------------------------------------------------------------------
// getMyTasks — tasks for the current user, grouped by urgency
// ---------------------------------------------------------------------------

export async function getMyTasks(
  userId: string,
  companyId: string
): Promise<MyTasksGroups> {
  const supabase = await createClient()
  const today = getTodayDateString()

  // All active tasks for the user (not completed/cancelled)
  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_SELECT)
    .eq('company_id', companyId)
    .eq('assigned_to', userId)
    .not('status', 'in', '(concluida,cancelada)')
    .order('due_date', { ascending: true, nullsFirst: false })

  if (error || !data) {
    return { overdue: [], today: [], upcoming: [] }
  }

  const tasks = data as unknown as TaskWithRelations[]

  const overdue: TaskWithRelations[] = []
  const todayTasks: TaskWithRelations[] = []
  const upcoming: TaskWithRelations[] = []

  for (const task of tasks) {
    if (!task.due_date) {
      upcoming.push(task)
      continue
    }
    if (task.due_date < today) {
      overdue.push(task)
    } else if (task.due_date === today) {
      todayTasks.push(task)
    } else {
      upcoming.push(task)
    }
  }

  return { overdue, today: todayTasks, upcoming }
}

// ---------------------------------------------------------------------------
// getTaskMetrics — dashboard summary metrics
// ---------------------------------------------------------------------------

export async function getTaskMetrics(
  companyId: string,
  userId?: string
): Promise<TaskMetrics> {
  const supabase = await createClient()
  const today = getTodayDateString()

  let q = supabase
    .from('tasks')
    .select('status, due_date')
    .eq('company_id', companyId)

  if (userId) q = q.eq('assigned_to', userId)

  const { data } = await q
  const tasks = (data ?? []) as { status: string; due_date: string | null }[]

  let pending = 0
  let todayCount = 0
  let overdue = 0
  let completed = 0

  for (const { status, due_date } of tasks) {
    if (status === 'concluida') { completed++; continue }

    if (
      ['pendente', 'em_andamento'].includes(status) &&
      (due_date === null || due_date >= today)
    ) pending++

    if (!['concluida', 'cancelada'].includes(status) && due_date === today) todayCount++

    if (
      ['pendente', 'em_andamento', 'atrasada'].includes(status) &&
      due_date !== null && due_date < today
    ) overdue++
  }

  return { pending, today: todayCount, overdue, completed }
}

// ---------------------------------------------------------------------------
// searchLeadsForTaskForm — quick lead search for task creation
// ---------------------------------------------------------------------------

export async function searchLeadsForTaskForm(
  q: string,
  companyId: string
): Promise<Array<{ id: string; name: string; phone: string }>> {
  if (!q || q.trim().length < 2) return []

  const supabase = await createClient()
  const safe = escapeLikeWildcards(q.trim())

  const { data } = await supabase
    .from('leads')
    .select('id, name, phone')
    .eq('company_id', companyId)
    .is('deleted_at', null)
    .or(`name.ilike.%${safe}%,phone.ilike.%${safe}%`)
    .limit(8)

  return data ?? []
}
