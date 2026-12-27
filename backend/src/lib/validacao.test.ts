import { describe, expect, it } from 'vitest'
import { normalizarDados, validarDados } from './validacao.js'

describe('normalizarDados', () => {
  it('remove espaços das pontas e normaliza a placa em maiúsculas', () => {
    expect(
      normalizarDados({ placa: ' abc1d23 ', marca: ' Toyota ', modelo: ' Corolla ', ano: '2024', valorDiaria: '129.90' })
    ).toEqual({
      placa: 'ABC1D23',
      marca: 'Toyota',
      modelo: 'Corolla',
      ano: 2024,
      valorDiaria: 129.9
    })
  })

  it('transforma os campos ausentes em strings vazias e zeros', () => {
    expect(normalizarDados({})).toEqual({ placa: '', marca: '', modelo: '', ano: 0, valorDiaria: 0 })
  })
})

describe('validarDados', () => {
  const valido = {
    placa: 'ABC-1234',
    marca: 'Toyota',
    modelo: 'Corolla',
    ano: new Date().getFullYear(),
    valorDiaria: 149.9
  }

  it('aceita veículo válido com placa no formato antigo', () => {
    expect(validarDados(valido)).toBeNull()
  })

  it('aceita veículo válido com placa Mercosul', () => {
    expect(validarDados({ ...valido, placa: 'ABC1D23' })).toBeNull()
  })

  it('rejeita placa inválida', () => {
    expect(validarDados({ ...valido, placa: '123-ABC' })).toMatch(/Placa inválida/)
  })

  it('rejeita marca ou modelo curtos', () => {
    expect(validarDados({ ...valido, marca: 'X' })).toMatch(/marca deve ter pelo menos 2/)
    expect(validarDados({ ...valido, modelo: 'X' })).toMatch(/modelo deve ter pelo menos 2/)
  })

  it('rejeita ano fora do intervalo e valor não positivo', () => {
    expect(validarDados({ ...valido, ano: 1949 })).toMatch(/O ano deve estar entre/)
    expect(validarDados({ ...valido, valorDiaria: 0 })).toMatch(/valor da diária/)
  })
})
