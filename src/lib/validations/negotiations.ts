import { z } from 'zod'

const PAYMENT_METHODS = ['a_vista', 'financiamento', 'consorcio', 'leasing'] as const
const LOSS_REASONS = [
  'preco',
  'produto',
  'concorrente',
  'prazo',
  'credito_negado',
  'desistencia',
  'sem_contato',
  'outro',
] as const

// ---------------------------------------------------------------------------
// Create / Update negotiation
// ---------------------------------------------------------------------------

export const CreateNegotiationSchema = z.object({
  lead_id: z.string().uuid('Lead inválido'),
  seller_id: z.string().uuid('Vendedor inválido'),
  vehicle: z.string().min(2, 'Veículo obrigatório').max(200),
  vehicle_year: z.number().int().min(1990).max(2100).optional().nullable(),
  vehicle_color: z.string().max(50).optional().nullable(),
  vehicle_plate: z.string().max(10).optional().nullable(),
  list_price: z.number().positive().optional().nullable(),
  proposed_price: z.number().positive('Valor proposto deve ser maior que zero'),
  payment_method: z.enum(PAYMENT_METHODS),
  installments: z.number().int().positive().optional().nullable(),
  down_payment: z.number().nonnegative().optional().nullable(),
  trade_in_vehicle: z.string().max(200).optional().nullable(),
  trade_in_value: z.number().nonnegative().optional().nullable(),
  extras_included: z.string().max(1000).optional().nullable(),
  visit_id: z.string().uuid().optional().nullable(),
})

export const UpdateNegotiationSchema = CreateNegotiationSchema.partial().omit({ lead_id: true })

// ---------------------------------------------------------------------------
// Proposals
// ---------------------------------------------------------------------------

export const AddProposalSchema = z.object({
  negotiation_id: z.string().uuid(),
  direction: z.enum(['seller_to_client', 'client_to_seller']),
  price: z.number().positive('Valor deve ser maior que zero'),
  payment_method: z.enum(PAYMENT_METHODS).optional().nullable(),
  down_payment: z.number().nonnegative().optional().nullable(),
  installments: z.number().int().positive().optional().nullable(),
  extras: z.string().max(500).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
})

// ---------------------------------------------------------------------------
// Status transitions
// ---------------------------------------------------------------------------

export const CloseNegotiationSchema = z.object({
  negotiationId: z.string().uuid(),
  final_price: z.number().positive('Valor final deve ser maior que zero'),
})

export const LoseNegotiationSchema = z.object({
  negotiationId: z.string().uuid(),
  lost_reason: z.enum(LOSS_REASONS),
  lost_reason_notes: z.string().max(1000).optional().nullable(),
})

export const RequestApprovalSchema = z.object({
  negotiationId: z.string().uuid(),
})

export const ApproveNegotiationSchema = z.object({
  negotiationId: z.string().uuid(),
  approval_notes: z.string().max(500).optional().nullable(),
})

export const RejectNegotiationSchema = z.object({
  negotiationId: z.string().uuid(),
  approval_notes: z.string().max(500).optional().nullable(),
})

// ---------------------------------------------------------------------------
// Inferred types
// ---------------------------------------------------------------------------

export type CreateNegotiationInput = z.infer<typeof CreateNegotiationSchema>
export type UpdateNegotiationInput = z.infer<typeof UpdateNegotiationSchema>
export type AddProposalInput = z.infer<typeof AddProposalSchema>
export type CloseNegotiationInput = z.infer<typeof CloseNegotiationSchema>
export type LoseNegotiationInput = z.infer<typeof LoseNegotiationSchema>
