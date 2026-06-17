import { z } from 'zod'

// ---------------------------------------------------------------------------
// Visit mutations
// ---------------------------------------------------------------------------

export const CreateVisitSchema = z.object({
  lead_id: z.string().uuid('Lead inválido'),
  seller_id: z.string().uuid('Vendedor inválido'),
  scheduled_at: z.string().min(1, 'Data e hora obrigatórias'),
  duration_minutes: z.number().int().min(15).max(480).default(60),
  location: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  vehicles_to_show: z.array(z.string().min(1)).optional().nullable(),
})

export const UpdateVisitSchema = z.object({
  seller_id: z.string().uuid().optional(),
  scheduled_at: z.string().optional(),
  duration_minutes: z.number().int().min(15).max(480).optional(),
  location: z.string().max(200).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  vehicles_to_show: z.array(z.string().min(1)).optional().nullable(),
})

export const ConfirmVisitSchema = z.object({
  visitId: z.string().uuid(),
  confirmationNotes: z.string().max(500).optional().nullable(),
})

export const RecordVisitResultSchema = z.object({
  visitId: z.string().uuid(),
  outcome: z.enum(['realizada', 'nao_compareceu']),
  resultNotes: z.string().max(2000).optional().nullable(),
  noShowReason: z.string().max(500).optional().nullable(),
})

export const RescheduleVisitSchema = z.object({
  visitId: z.string().uuid(),
  scheduled_at: z.string().min(1, 'Nova data e hora obrigatórias'),
  notes: z.string().max(500).optional().nullable(),
})

export const CancelVisitSchema = z.object({
  visitId: z.string().uuid(),
  cancelledReason: z.string().max(500).optional().nullable(),
})

// ---------------------------------------------------------------------------
// Inferred types
// ---------------------------------------------------------------------------

export type CreateVisitInput = z.infer<typeof CreateVisitSchema>
export type UpdateVisitInput = z.infer<typeof UpdateVisitSchema>
export type ConfirmVisitInput = z.infer<typeof ConfirmVisitSchema>
export type RecordVisitResultInput = z.infer<typeof RecordVisitResultSchema>
export type RescheduleVisitInput = z.infer<typeof RescheduleVisitSchema>
export type CancelVisitInput = z.infer<typeof CancelVisitSchema>
