import { z } from 'zod'

export const MoveLeadSchema = z.object({
  leadId: z.string().uuid(),
  newStageId: z.string().uuid(),
  previousStageId: z.string().uuid().nullable(),
})

export type MoveLeadInput = z.infer<typeof MoveLeadSchema>
