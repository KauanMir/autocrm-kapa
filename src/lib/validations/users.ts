import { z } from 'zod'

export const InviteUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  full_name: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome muito longo'),
  role: z.enum(['admin', 'sdr', 'seller'], {
    required_error: 'Perfil é obrigatório',
    invalid_type_error: 'Perfil inválido',
  }),
})

export type InviteUserInput = z.infer<typeof InviteUserSchema>

export const UpdateUserRoleSchema = z.object({
  userId: z.string().uuid('ID de usuário inválido'),
  role: z.enum(['admin', 'sdr', 'seller'], {
    required_error: 'Perfil é obrigatório',
    invalid_type_error: 'Perfil inválido',
  }),
})

export type UpdateUserRoleInput = z.infer<typeof UpdateUserRoleSchema>
