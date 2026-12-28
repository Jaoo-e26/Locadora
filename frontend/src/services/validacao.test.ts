import { describe, expect, it } from 'vitest'
import { dataMinimaDevolucao, validarLocacao } from './validacao'

describe('dataMinimaDevolucao', () => {
  it('returns the next local calendar day when called late in the evening', () => {
    const agora = new Date(2026, 11, 28, 23, 30, 0)
    expect(dataMinimaDevolucao(agora)).toBe('2026-12-29')
  })

  it('handles month and year boundaries using local calendar dates', () => {
    expect(dataMinimaDevolucao(new Date(2026, 11, 31, 23, 59, 0))).toBe('2027-01-01')
  })
})
