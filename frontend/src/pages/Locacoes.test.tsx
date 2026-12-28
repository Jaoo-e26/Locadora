// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import Locacoes from './Locacoes'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }))

const apiMock = api as unknown as {
  get: ReturnType<typeof vi.fn>
  post: ReturnType<typeof vi.fn>
  patch: ReturnType<typeof vi.fn>
}

const veiculoDisponivel = {
  id: 2, placa: 'XYZ-9876', marca: 'Honda', modelo: 'Civic', ano: 2023,
  valorDiaria: '120.00', status: 'DISPONIVEL'
}
const locacaoAberta = {
  id: 7, usuarioId: 1, veiculoId: 2,
  dataRetirada: '2026-01-10T10:00:00.000Z',
  dataPrevistaDevolucao: '2026-01-15T00:00:00.000Z',
  dataDevolucao: null, valorTotal: null,
  veiculo: { ...veiculoDisponivel, status: 'ALUGADO' }
}

function dataFutura() {
  const data = new Date()
  data.setDate(data.getDate() + 3)
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
}

describe('Locacoes', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(cleanup)

  it('mostra estado vazio quando não existem locações', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: [] })
    render(<Locacoes />)
    expect(await screen.findByText('Nenhuma locação registrada')).toBeInTheDocument()
  })

  it('cria locação com veículo e data futura', async () => {
    apiMock.get
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [veiculoDisponivel] })
      .mockResolvedValueOnce({ data: [locacaoAberta] })
      .mockResolvedValueOnce({ data: [] })
    apiMock.post.mockResolvedValueOnce({ data: locacaoAberta })
    render(<Locacoes />)

    fireEvent.click(await screen.findByRole('button', { name: '+ Nova locação' }))
    fireEvent.change(screen.getByLabelText('Veículo disponível'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Data prevista de devolução'), { target: { value: dataFutura() } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar locação' }))

    await vi.waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/locacoes', {
      veiculoId: 2, dataPrevistaDevolucao: dataFutura()
    }))
    expect(await screen.findByText('Locação registrada com sucesso!')).toBeInTheDocument()
  })

  it('confirma a devolução e chama o endpoint correspondente', async () => {
    apiMock.get
      .mockResolvedValueOnce({ data: [locacaoAberta] })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [{ ...locacaoAberta, dataDevolucao: '2026-01-12T12:00:00Z', valorTotal: '240.00' }] })
      .mockResolvedValueOnce({ data: [veiculoDisponivel] })
    apiMock.patch.mockResolvedValueOnce({})
    render(<Locacoes />)

    await screen.findByText('Honda Civic')
    fireEvent.click(screen.getByRole('button', { name: 'Devolver' }))
    const dialogo = screen.getByRole('dialog')
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Confirmar devolução' }))

    await vi.waitFor(() => expect(apiMock.patch).toHaveBeenCalledWith('/locacoes/7/devolucao'))
    expect(await screen.findByText(/Devolução de Honda Civic registrada com sucesso/)).toBeInTheDocument()
  })
})
