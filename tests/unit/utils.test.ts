import { describe, it, expect } from 'vitest'
import {
  formatCurrency,
  formatDate,
  relativeTime,
  getInitials,
  escapeLikeWildcards,
  slugify,
  isOverdue,
  isDueToday,
  getTodayDateString,
} from '@/lib/utils'

describe('formatCurrency', () => {
  it('formata valor em BRL', () => {
    expect(formatCurrency(1000)).toContain('1.000')
    expect(formatCurrency(1000)).toContain('R$')
  })
  it('formata zero', () => {
    expect(formatCurrency(0)).toContain('0')
  })
  it('formata valor com centavos', () => {
    expect(formatCurrency(1234.56)).toContain('1.234,56')
  })
})

describe('formatDate', () => {
  it('retorna data no formato DD/MM/YYYY', () => {
    expect(formatDate('2025-06-04T00:00:00Z')).toMatch(/\d{2}\/\d{2}\/\d{4}/)
  })
})

describe('relativeTime', () => {
  it('retorna "Agora mesmo" para datas recentes', () => {
    const now = new Date().toISOString()
    expect(relativeTime(now)).toBe('Agora mesmo')
  })

  it('retorna "há X dias" para datas passadas', () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86_400_000).toISOString()
    expect(relativeTime(threeDaysAgo)).toContain('dias')
  })

  it('retorna "Ontem" para data de ontem', () => {
    const yesterday = new Date(Date.now() - 86_400_000).toISOString()
    expect(relativeTime(yesterday)).toBe('Ontem')
  })
})

describe('getInitials', () => {
  it('retorna iniciais de nome completo', () => {
    expect(getInitials('João Silva')).toBe('JS')
  })
  it('retorna inicial de nome simples', () => {
    expect(getInitials('Maria')).toBe('M')
  })
  it('usa apenas as 2 primeiras palavras', () => {
    expect(getInitials('Ana Beatriz Santos')).toBe('AB')
  })
  it('retorna maiúsculas', () => {
    expect(getInitials('carlos ferreira')).toBe('CF')
  })
})

describe('escapeLikeWildcards', () => {
  it('escapa %', () => {
    expect(escapeLikeWildcards('100%')).toBe('100\\%')
  })
  it('escapa _', () => {
    expect(escapeLikeWildcards('nome_teste')).toBe('nome\\_teste')
  })
  it('escapa múltiplos wildcards', () => {
    expect(escapeLikeWildcards('%100% e_mais')).toBe('\\%100\\% e\\_mais')
  })
  it('não modifica strings sem wildcards', () => {
    expect(escapeLikeWildcards('João Silva')).toBe('João Silva')
  })
  it('string vazia permanece vazia', () => {
    expect(escapeLikeWildcards('')).toBe('')
  })
})

describe('slugify', () => {
  it('converte espaços em hífens', () => {
    expect(slugify('AutoCRM Demo')).toBe('autocrm-demo')
  })
  it('remove acentos', () => {
    expect(slugify('Gestão de Leads')).toBe('gestao-de-leads')
  })
  it('converte para minúsculas', () => {
    expect(slugify('AUTOCRM')).toBe('autocrm')
  })
})

describe('getTodayDateString', () => {
  it('retorna string no formato YYYY-MM-DD', () => {
    expect(getTodayDateString()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('isOverdue', () => {
  it('retorna false para status concluída', () => {
    expect(isOverdue('2020-01-01', 'concluida')).toBe(false)
  })
  it('retorna false para due_date nulo', () => {
    expect(isOverdue(null, 'pendente')).toBe(false)
  })
  it('retorna true para data passada e status pendente', () => {
    expect(isOverdue('2020-01-01', 'pendente')).toBe(true)
  })
  it('retorna false para data futura', () => {
    expect(isOverdue('2099-01-01', 'pendente')).toBe(false)
  })
})

describe('isDueToday', () => {
  it('retorna true para data de hoje', () => {
    expect(isDueToday(getTodayDateString())).toBe(true)
  })
  it('retorna false para data passada', () => {
    expect(isDueToday('2020-01-01')).toBe(false)
  })
  it('retorna false para null', () => {
    expect(isDueToday(null)).toBe(false)
  })
})
