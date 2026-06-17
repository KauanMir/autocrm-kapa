import type { TaskStatus, TaskPriority } from '@/types'

// ---------------------------------------------------------------------------
// Task domain types
// ---------------------------------------------------------------------------

export interface TaskProfile {
  id: string
  full_name: string
  avatar_url: string | null
}

export interface TaskLead {
  id: string
  name: string
  phone: string
}

export interface Task {
  id: string
  company_id: string
  lead_id: string | null
  assigned_to: string
  created_by: string
  title: string
  description: string | null
  type: 'manual' | 'auto_first_contact' | 'auto_followup' | 'auto_visit_confirm' | 'auto_reschedule'
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  due_time: string | null
  completed_at: string | null
  completed_by: string | null
  completion_notes: string | null
  cancelled_at: string | null
  created_at: string
  updated_at: string
}

export interface TaskWithRelations extends Task {
  lead: TaskLead | null
  assigned_profile: TaskProfile | null
  created_profile: TaskProfile | null
}

// ---------------------------------------------------------------------------
// Dashboard metrics
// ---------------------------------------------------------------------------

export interface TaskMetrics {
  pending: number
  today: number
  overdue: number
  completed: number
}

// ---------------------------------------------------------------------------
// My Tasks grouped view
// ---------------------------------------------------------------------------

export interface MyTasksGroups {
  overdue: TaskWithRelations[]
  today: TaskWithRelations[]
  upcoming: TaskWithRelations[]
}

// ---------------------------------------------------------------------------
// Pagination result
// ---------------------------------------------------------------------------

export interface TasksPage {
  tasks: TaskWithRelations[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
