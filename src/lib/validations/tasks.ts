import { z } from 'zod'

// ---------------------------------------------------------------------------
// Task mutations
// ---------------------------------------------------------------------------

export const CreateTaskSchema = z.object({
  title: z
    .string()
    .min(3, 'Título deve ter pelo menos 3 caracteres')
    .max(200, 'Título muito longo'),
  description: z.string().max(2000).optional().nullable(),
  lead_id: z.string().uuid().optional().nullable(),
  assigned_to: z.string().uuid('Selecione um responsável'),
  priority: z.enum(['alta', 'media', 'baixa']),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida')
    .optional()
    .nullable(),
  due_time: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Hora inválida')
    .optional()
    .nullable(),
})

export const UpdateTaskSchema = CreateTaskSchema.partial()

export const CompleteTaskSchema = z.object({
  taskId: z.string().uuid(),
  completionNotes: z.string().max(1000).optional().nullable(),
})

export const RescheduleTaskSchema = z.object({
  taskId: z.string().uuid(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  dueTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Hora inválida')
    .optional()
    .nullable(),
  reason: z.string().max(500).optional().nullable(),
})

export const CancelTaskSchema = z.object({
  taskId: z.string().uuid(),
  reason: z.string().max(500).optional().nullable(),
})

// ---------------------------------------------------------------------------
// Inferred types
// ---------------------------------------------------------------------------

export type CreateTaskInput = z.infer<typeof CreateTaskSchema>
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>
export type CompleteTaskInput = z.infer<typeof CompleteTaskSchema>
export type RescheduleTaskInput = z.infer<typeof RescheduleTaskSchema>
export type CancelTaskInput = z.infer<typeof CancelTaskSchema>
