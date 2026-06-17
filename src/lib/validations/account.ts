import { z } from 'zod'

export const UpdateProfileSchema = z.object({
  full_name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome muito longo'),
  phone: z
    .string()
    .max(20, 'Telefone muito longo')
    .optional()
    .nullable()
    .transform((v) => v || null),
})

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>
