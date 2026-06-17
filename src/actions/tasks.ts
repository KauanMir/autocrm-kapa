'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import {
  CreateTaskSchema,
  UpdateTaskSchema,
  CompleteTaskSchema,
  RescheduleTaskSchema,
  CancelTaskSchema,
} from '@/lib/validations/tasks'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'
import { searchLeadsForTaskForm } from '@/queries/tasks'

// ---------------------------------------------------------------------------
// Auth helper
// ---------------------------------------------------------------------------

async function getAuthCtx() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) return null
  return {
    supabase,
    userId: user.id,
    companyId: (user.app_metadata?.company_id as string) ?? null,
    role: (user.app_metadata?.role as string) ?? 'seller',
  }
}

// ---------------------------------------------------------------------------
// createTask
// ---------------------------------------------------------------------------

export async function createTask(
  rawData: z.infer<typeof CreateTaskSchema>
): Promise<ActionResult<{ id: string }>> {
  const validated = CreateTaskSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos. Verifique o formulário.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }
  if (!ctx.companyId) return { success: false, error: 'Empresa não configurada.' }

  const { supabase, userId, companyId } = ctx
  const data = validated.data

  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      company_id: companyId,
      created_by: userId,
      assigned_to: data.assigned_to,
      lead_id: data.lead_id ?? null,
      title: data.title,
      description: data.description ?? null,
      priority: data.priority,
      due_date: data.due_date ?? null,
      due_time: data.due_time ?? null,
      status: 'pendente',
      type: 'manual',
    })
    .select('id')
    .single()

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  // If task has a lead, log to lead_activities
  if (data.lead_id) {
    await supabase.from('lead_activities').insert({
      lead_id: data.lead_id,
      company_id: companyId,
      user_id: userId,
      type: 'task_created',
      title: 'Tarefa criada',
      metadata: {
        task_id: task.id,
        task_title: data.title,
        priority: data.priority,
        due_date: data.due_date,
      },
    })

    // Update last_activity_at on lead
    await supabase
      .from('leads')
      .update({
        last_activity_at: new Date().toISOString(),
        last_activity_type: 'task_created',
      })
      .eq('id', data.lead_id)
  }

  revalidatePath(ROUTES.TASKS)
  if (data.lead_id) revalidatePath(`/leads/${data.lead_id}`)
  return { success: true, data: { id: task.id } }
}

// ---------------------------------------------------------------------------
// updateTask
// ---------------------------------------------------------------------------

export async function updateTask(
  id: string,
  rawData: z.infer<typeof UpdateTaskSchema>
): Promise<ActionResult> {
  const validated = UpdateTaskSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx

  const { error } = await supabase
    .from('tasks')
    .update(validated.data)
    .eq('id', id)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.TASKS)
  revalidatePath(`/tasks/${id}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// completeTask
// ---------------------------------------------------------------------------

export async function completeTask(
  rawData: z.infer<typeof CompleteTaskSchema>
): Promise<ActionResult> {
  const validated = CompleteTaskSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { taskId, completionNotes } = validated.data
  const now = new Date().toISOString()

  // Fetch the task to get lead_id and title
  const { data: task } = await supabase
    .from('tasks')
    .select('id, lead_id, title')
    .eq('id', taskId)
    .single()

  const { error } = await supabase
    .from('tasks')
    .update({
      status: 'concluida',
      completed_at: now,
      completed_by: userId,
      completion_notes: completionNotes ?? null,
    })
    .eq('id', taskId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  // Log to lead_activities if task has a lead
  if (task?.lead_id) {
    await supabase.from('lead_activities').insert({
      lead_id: task.lead_id,
      company_id: companyId,
      user_id: userId,
      type: 'note_added',
      title: `Tarefa concluída: ${task.title}`,
      content: completionNotes ?? null,
      metadata: { task_id: taskId, completed_at: now },
    })

    await supabase
      .from('leads')
      .update({
        last_activity_at: now,
        last_activity_type: 'note_added',
      })
      .eq('id', task.lead_id)

    revalidatePath(`/leads/${task.lead_id}`)
  }

  revalidatePath(ROUTES.TASKS)
  revalidatePath(`/tasks/${taskId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// rescheduleTask
// ---------------------------------------------------------------------------

export async function rescheduleTask(
  rawData: z.infer<typeof RescheduleTaskSchema>
): Promise<ActionResult> {
  const validated = RescheduleTaskSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, userId, companyId } = ctx
  const { taskId, dueDate, dueTime, reason } = validated.data

  // Fetch the task to get lead_id, title, and previous due_date
  const { data: task } = await supabase
    .from('tasks')
    .select('id, lead_id, title, due_date, due_time')
    .eq('id', taskId)
    .single()

  const { error } = await supabase
    .from('tasks')
    .update({
      due_date: dueDate,
      due_time: dueTime ?? null,
      status: 'pendente', // Reset status on reschedule
    })
    .eq('id', taskId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  // Log reschedule to lead_activities if task has a lead
  if (task?.lead_id) {
    await supabase.from('lead_activities').insert({
      lead_id: task.lead_id,
      company_id: companyId,
      user_id: userId,
      type: 'note_added',
      title: `Tarefa reagendada: ${task.title}`,
      content: reason ?? null,
      metadata: {
        task_id: taskId,
        from_date: task.due_date,
        to_date: dueDate,
        reason,
      },
    })

    revalidatePath(`/leads/${task.lead_id}`)
  }

  revalidatePath(ROUTES.TASKS)
  revalidatePath(`/tasks/${taskId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// cancelTask
// ---------------------------------------------------------------------------

export async function cancelTask(
  rawData: z.infer<typeof CancelTaskSchema>
): Promise<ActionResult> {
  const validated = CancelTaskSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const ctx = await getAuthCtx()
  if (!ctx) return { success: false, error: 'Sessão expirada.' }

  const { supabase, companyId } = ctx
  const { taskId } = validated.data

  const { error } = await supabase
    .from('tasks')
    .update({
      status: 'cancelada',
      cancelled_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('company_id', companyId!)

  if (error) {
    return { success: false, error: mapSupabaseError(error.code) }
  }

  revalidatePath(ROUTES.TASKS)
  revalidatePath(`/tasks/${taskId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// searchLeadsForTaskFormAction — server action wrapper for client-side search
// ---------------------------------------------------------------------------

export async function searchLeadsForTaskFormAction(
  q: string
): Promise<Array<{ id: string; name: string; phone: string }>> {
  const ctx = await getAuthCtx()
  if (!ctx?.companyId) return []
  return searchLeadsForTaskForm(q, ctx.companyId)
}
