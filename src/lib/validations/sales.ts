import { z } from 'zod'

// ---------------------------------------------------------------------------
// Confirm delivery
// ---------------------------------------------------------------------------

export const ConfirmDeliverySchema = z.object({
  saleId: z.string().uuid(),
  delivery_notes: z.string().max(1000).optional().nullable(),
})

// ---------------------------------------------------------------------------
// Cancel sale
// ---------------------------------------------------------------------------

export const CancelSaleSchema = z.object({
  saleId: z.string().uuid(),
  cancelled_reason: z.string().min(1, 'Informe o motivo do cancelamento').max(1000),
})

// ---------------------------------------------------------------------------
// Inferred types
// ---------------------------------------------------------------------------

export type ConfirmDeliveryInput = z.infer<typeof ConfirmDeliverySchema>
export type CancelSaleInput = z.infer<typeof CancelSaleSchema>
