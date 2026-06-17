import { describe, it, expect } from 'vitest'
import { ConfirmDeliverySchema, CancelSaleSchema } from '@/lib/validations/sales'
import { CloseNegotiationSchema, LoseNegotiationSchema } from '@/lib/validations/negotiations'

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000'

describe('ConfirmDeliverySchema', () => {
  it('aceita saleId válido com notas opcionais', () => {
    const result = ConfirmDeliverySchema.safeParse({ saleId: VALID_UUID, delivery_notes: 'Entregue ao cliente' })
    expect(result.success).toBe(true)
  })
  it('aceita saleId válido sem notas', () => {
    const result = ConfirmDeliverySchema.safeParse({ saleId: VALID_UUID })
    expect(result.success).toBe(true)
  })
  it('rejeita UUID inválido', () => {
    const result = ConfirmDeliverySchema.safeParse({ saleId: 'nao-e-uuid' })
    expect(result.success).toBe(false)
  })
  it('aceita delivery_notes null', () => {
    const result = ConfirmDeliverySchema.safeParse({ saleId: VALID_UUID, delivery_notes: null })
    expect(result.success).toBe(true)
  })
})

describe('CancelSaleSchema', () => {
  it('aceita saleId e motivo válidos', () => {
    const result = CancelSaleSchema.safeParse({ saleId: VALID_UUID, cancelled_reason: 'Desistência do cliente' })
    expect(result.success).toBe(true)
  })
  it('rejeita motivo vazio', () => {
    const result = CancelSaleSchema.safeParse({ saleId: VALID_UUID, cancelled_reason: '' })
    expect(result.success).toBe(false)
  })
  it('rejeita motivo sem saleId', () => {
    const result = CancelSaleSchema.safeParse({ cancelled_reason: 'Motivo' })
    expect(result.success).toBe(false)
  })
  it('rejeita motivo com mais de 1000 caracteres', () => {
    const result = CancelSaleSchema.safeParse({ saleId: VALID_UUID, cancelled_reason: 'x'.repeat(1001) })
    expect(result.success).toBe(false)
  })
})

describe('CloseNegotiationSchema', () => {
  it('aceita negotiationId e final_price válidos', () => {
    const result = CloseNegotiationSchema.safeParse({ negotiationId: VALID_UUID, final_price: 50000 })
    expect(result.success).toBe(true)
  })
  it('rejeita final_price zero', () => {
    const result = CloseNegotiationSchema.safeParse({ negotiationId: VALID_UUID, final_price: 0 })
    expect(result.success).toBe(false)
  })
  it('rejeita final_price negativo', () => {
    const result = CloseNegotiationSchema.safeParse({ negotiationId: VALID_UUID, final_price: -100 })
    expect(result.success).toBe(false)
  })
  it('rejeita UUID inválido', () => {
    const result = CloseNegotiationSchema.safeParse({ negotiationId: 'invalido', final_price: 50000 })
    expect(result.success).toBe(false)
  })
})

describe('LoseNegotiationSchema', () => {
  it('aceita todos os motivos válidos', () => {
    const reasons = ['preco', 'produto', 'concorrente', 'prazo', 'credito_negado', 'desistencia', 'sem_contato', 'outro'] as const
    for (const reason of reasons) {
      const result = LoseNegotiationSchema.safeParse({ negotiationId: VALID_UUID, lost_reason: reason })
      expect(result.success, `motivo "${reason}" deveria ser válido`).toBe(true)
    }
  })
  it('rejeita motivo desconhecido', () => {
    const result = LoseNegotiationSchema.safeParse({ negotiationId: VALID_UUID, lost_reason: 'motivo_invalido' })
    expect(result.success).toBe(false)
  })
  it('aceita notes opcionais', () => {
    const result = LoseNegotiationSchema.safeParse({
      negotiationId: VALID_UUID,
      lost_reason: 'preco',
      lost_reason_notes: 'Concorrente ofereceu desconto maior',
    })
    expect(result.success).toBe(true)
  })
})
