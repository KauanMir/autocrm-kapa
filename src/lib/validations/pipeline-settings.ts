import { z } from 'zod'

const colorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Cor deve ser um hex válido (ex: #3b82f6)')
  .optional()
  .nullable()
  .transform((v) => v || null)

export const CreateStageSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(60, 'Nome muito longo'),
  description: z
    .string()
    .max(200, 'Descrição muito longa')
    .optional()
    .nullable()
    .transform((v) => v || null),
  color: colorSchema,
  position: z.coerce
    .number({ invalid_type_error: 'Posição deve ser um número' })
    .int('Posição deve ser inteira')
    .min(0, 'Posição mínima é 0'),
})

export type CreateStageInput = z.infer<typeof CreateStageSchema>

export const UpdateStageSchema = z.object({
  id: z.string().uuid('ID inválido'),
  name: z.string().min(1, 'Nome é obrigatório').max(60, 'Nome muito longo'),
  description: z
    .string()
    .max(200, 'Descrição muito longa')
    .optional()
    .nullable()
    .transform((v) => v || null),
  color: colorSchema,
  position: z.coerce
    .number({ invalid_type_error: 'Posição deve ser um número' })
    .int('Posição deve ser inteira')
    .min(0, 'Posição mínima é 0'),
})

export type UpdateStageInput = z.infer<typeof UpdateStageSchema>
