import { z } from 'zod'

// ---------------------------------------------------------------------------
// Zod schemas for lead mutations
// ---------------------------------------------------------------------------

const CURRENT_YEAR = new Date().getFullYear()

// HTML number inputs return "" when empty; preprocess converts "" → undefined
// so the .optional() short-circuit runs instead of z.coerce producing 0.
function emptyToUndefined(v: unknown) {
  return v === '' ? undefined : v
}

export const CreateLeadSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(200, 'Nome muito longo'),
  phone: z
    .string()
    .min(10, 'Telefone deve ter pelo menos 10 dígitos')
    .max(20, 'Telefone muito longo'),
  phone_secondary: z.string().max(20).optional().nullable(),
  email: z
    .union([z.string().email('E-mail inválido'), z.literal('')])
    .optional()
    .nullable()
    .transform((v) => v || null),
  cpf: z.string().max(14).optional().nullable(),
  interest_vehicle: z.string().max(200).optional().nullable(),
  interest_year_from: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .int()
      .min(1950, 'Ano inválido')
      .max(CURRENT_YEAR + 2, 'Ano inválido')
      .optional()
      .nullable(),
  ),
  interest_year_to: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .int()
      .min(1950, 'Ano inválido')
      .max(CURRENT_YEAR + 2, 'Ano inválido')
      .optional()
      .nullable(),
  ),
  payment_method: z
    .enum(['a_vista', 'financiamento', 'consorcio', 'leasing'])
    .optional()
    .nullable(),
  has_trade_in: z.boolean().optional().nullable(),
  trade_in_vehicle: z.string().max(200).optional().nullable(),
  trade_in_estimated_value: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive('Valor deve ser positivo').optional().nullable(),
  ),
  budget: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive('Orçamento deve ser positivo').optional().nullable(),
  ),
  urgency: z.enum(['baixa', 'media', 'alta']).optional().nullable(),
  origin: z
    .enum(['visita_fisica', 'telefone', 'indicacao', 'portal', 'site', 'outro'])
    .optional()
    .nullable(),
  origin_detail: z.string().max(500).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  assigned_to: z.string().uuid().optional().nullable(),
})

export const UpdateLeadSchema = CreateLeadSchema.partial()

export const AssignLeadSchema = z.object({
  leadId: z.string().uuid(),
  assignedTo: z.string().uuid().nullable(),
})

export const AddLeadNoteSchema = z.object({
  leadId: z.string().uuid(),
  content: z
    .string()
    .min(3, 'Observação muito curta')
    .max(2000, 'Observação muito longa'),
})

export const LoseLeadSchema = z.object({
  leadId: z.string().uuid(),
  lostReason: z.enum([
    'preco',
    'produto',
    'concorrente',
    'prazo',
    'credito_negado',
    'desistencia',
    'sem_contato',
    'outro',
  ]),
  lostReasonNotes: z.string().max(1000).optional().nullable(),
})

export const ChangeLeadStatusSchema = z.object({
  leadId: z.string().uuid(),
  status: z.enum(['novo', 'qualificado', 'em_negociacao']),
})

// ---------------------------------------------------------------------------
// Inferred types
// ---------------------------------------------------------------------------

export type CreateLeadInput = z.infer<typeof CreateLeadSchema>
export type UpdateLeadInput = z.infer<typeof UpdateLeadSchema>
export type AssignLeadInput = z.infer<typeof AssignLeadSchema>
export type AddLeadNoteInput = z.infer<typeof AddLeadNoteSchema>
export type LoseLeadInput = z.infer<typeof LoseLeadSchema>
export type ChangeLeadStatusInput = z.infer<typeof ChangeLeadStatusSchema>
