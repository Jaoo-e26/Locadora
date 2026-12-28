import { describe, expect, it } from 'vitest'
import { ANO_MAXIMO, ANO_MINIMO, dataMinimaDevolucao, validarLocacao, validarVeiculo } from './validacao'

const veiculoValido = {
  placa: 'ABC-1234',
  marca: 'Toyota',
  modelo: 'Corolla',
  ano: '2024',
  valorDiaria: '149.90'
}

function dataLocal(diasNoFuturo: number): string {
  const data = new Date()
  data.setDate(data.getDate() + diasNoFuturo)
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

describe('validarVeiculo', () => {
  it('aceita um veículo válido com placa antiga', () => {
    expect(validarVeiculo(veiculoValido)).toBeNull()
  })

  it('aceita placa Mercosul sem diferenciar maiúsculas de minúsculas', () => {
    expect(validarVeiculo({ ...veiculoValido, placa: 'abc1d23' })).toBeNull()
  })

  it('exige a placa e o formato brasileiro', () => {
    expect(validarVeiculo({ ...veiculoValido, placa: '' })).toBe('Informe a placa do veículo')
    expect(validarVeiculo({ ...veiculoValido, placa: '123-XYZ' })).toMatch(/Placa inválida/)
  })

  it('exige marca e modelo com pelo menos 2 caracteres', () => {
    expect(validarVeiculo({ ...veiculoValido, marca: ' ' })).toBe('Informe a marca do veículo')
    expect(validarVeiculo({ ...veiculoValido, marca: 'T' })).toBe('A marca deve ter pelo menos 2 caracteres')
    expect(validarVeiculo({ ...veiculoValido, modelo: 'C' })).toBe('O modelo deve ter pelo menos 2 caracteres')
  })

  it('valida ano e valor da diária', () => {
    expect(validarVeiculo({ ...veiculoValido, ano: '' })).toBe('Informe o ano do veículo')
    expect(validarVeiculo({ ...veiculoValido, ano: String(ANO_MINIMO - 1) })).toMatch(/Ano inválido/)
    expect(validarVeiculo({ ...veiculoValido, ano: String(ANO_MAXIMO + 1) })).toMatch(/Ano inválido/)
    expect(validarVeiculo({ ...veiculoValido, valorDiaria: '0' })).toBe('O valor da diária deve ser maior que zero')
    expect(validarVeiculo({ ...veiculoValido, valorDiaria: 'abc' })).toBe('O valor da diária deve ser maior que zero')
  })
})

describe('dataMinimaDevolucao', () => {
  it('returns the next local calendar day when called late in the evening', () => {
    const agora = new Date(2026, 11, 28, 23, 30, 0)
    expect(dataMinimaDevolucao(agora)).toBe('2026-12-29')
  })

  it('handles month and year boundaries using local calendar dates', () => {
    expect(dataMinimaDevolucao(new Date(2026, 11, 31, 23, 59, 0))).toBe('2027-01-01')
  })
})

describe('validarLocacao', () => {
  it('aceita veículo válido e data futura', () => {
    expect(validarLocacao('1', dataLocal(2))).toBeNull()
  })

  it('exige a seleção de um veículo', () => {
    expect(validarLocacao('', dataLocal(2))).toBe('Selecione um veículo disponível')
    expect(validarLocacao('0', dataLocal(2))).toBe('Selecione um veículo disponível')
  })

  it('rejeita data vazia, passada ou de hoje', () => {
    expect(validarLocacao('1', '')).toBe('Informe a data prevista de devolução')
    expect(validarLocacao('1', dataLocal(-1))).toMatch(/depois de hoje/)
    expect(validarLocacao('1', dataLocal(0))).toMatch(/depois de hoje/)
  })
})
