import { describe, expect, it } from 'vitest'
import { mensagemDeErro } from './erros'

describe('mensagemDeErro', () => {
  it('usa a mensagem devolvida pela API quando existe', () => {
    const erro = { isAxiosError: true, response: { data: { erro: 'Placa já cadastrada' } } }
    expect(mensagemDeErro(erro)).toBe('Placa já cadastrada')
  })

  it('explica quando a API não está configurada', () => {
    const erro = { isAxiosError: true, code: 'ERR_API_NAO_CONFIGURADA' }
    expect(mensagemDeErro(erro)).toBe('A API não está configurada neste ambiente. Defina VITE_API_URL.')
  })

  it('retorna uma mensagem de conexão para outros erros', () => {
    expect(mensagemDeErro(new Error('offline'))).toBe('Não foi possível conectar ao servidor')
  })
})
