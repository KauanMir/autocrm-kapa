import { z } from 'zod'

// ---------------------------------------------------------------------------
// UpdateCompanyInfoSchema
// ---------------------------------------------------------------------------

export const UpdateCompanyInfoSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(200, 'Nome muito longo'),
  cnpj: z
    .string()
    .regex(/^\d{14}$/, 'CNPJ deve ter exatamente 14 dígitos numéricos')
    .optional()
    .nullable()
    .transform((v) => v || null),
  phone: z.string().max(20, 'Telefone muito longo').optional().nullable().transform((v) => v || null),
  email: z
    .union([z.string().email('E-mail inválido'), z.literal('')])
    .optional()
    .nullable()
    .transform((v) => v || null),
  address: z.string().max(300, 'Endereço muito longo').optional().nullable().transform((v) => v || null),
  city: z.string().max(100, 'Cidade muito longa').optional().nullable().transform((v) => v || null),
  state: z
    .string()
    .length(2, 'Estado deve ter exatamente 2 caracteres')
    .optional()
    .nullable()
    .transform((v) => v || null),
  timezone: z.string().min(1, 'Timezone é obrigatório').max(60),
})

export type UpdateCompanyInfoInput = z.infer<typeof UpdateCompanyInfoSchema>

// ---------------------------------------------------------------------------
// UpdateBusinessRulesSchema
// ---------------------------------------------------------------------------

export const UpdateBusinessRulesSchema = z.object({
  max_discount_percent: z.coerce
    .number({ invalid_type_error: 'Deve ser um número' })
    .min(0, 'Mínimo 0%')
    .max(100, 'Máximo 100%'),
  require_approval_above: z.coerce
    .number({ invalid_type_error: 'Deve ser um número' })
    .min(0, 'Mínimo 0%')
    .max(100, 'Máximo 100%'),
  first_contact_hours: z.coerce
    .number({ invalid_type_error: 'Deve ser um número' })
    .int('Deve ser um número inteiro')
    .min(1, 'Mínimo 1 hora')
    .max(72, 'Máximo 72 horas'),
  inactive_lead_alert_days: z.coerce
    .number({ invalid_type_error: 'Deve ser um número' })
    .int('Deve ser um número inteiro')
    .min(1, 'Mínimo 1 dia')
    .max(365, 'Máximo 365 dias'),
})

export type UpdateBusinessRulesInput = z.infer<typeof UpdateBusinessRulesSchema>
