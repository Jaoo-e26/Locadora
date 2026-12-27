// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Locacoes from './Locacoes'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn()
  }
}))

const apiMock = api as unknown as {
  get: ReturnType<typeof vi.fn>
  post: ReturnType<typeof vi.fn>
  patch: ReturnType<typeof vi.fn>
}

const abertas = [
  {
    id: 7,
    usuarioId: 1,
    veiculoId: 2,
    dataRetirada: '2026-01-10T10:00:00.000Z',
    dataPrevistaDevolucao: '2026-01-15T00:00:00.000Z',
    dataDevolucao: null,
    valorTotal: null,
    veiculo: { id: 2, placa: 'XYZ-9876', marca: 'Honda', modelo: 'Civic', ano: 2023, valorDiaria: '120.00', status: 'ALUGADO' }
  }
]

describe('Locacoes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('mostra estado vazio quando não existem locações', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: [] })

    render(<Locacoes />)

    expect(await screen.findByText('Nenhuma locação registrada')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar primeira locação' })).not.toBeInTheDocument()
  })

  it('mostra falha e oferece nova tentativa', async () => {
    apiMock.get.mockRejectedValueOnce(new Error('offline'))
    const user = userEvent.setup()

    render(<Locacoes />)

    expect(await screen.findByText('Não foi possível carregar as locações')).toBeInTheDocument()
    apiMock.get.mockResolvedValueOnce({ data: abertas }).mockResolvedValueOnce({ data: [] })
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('Honda Civic')).toBeInTheDocument()
  })

  it('filtra locações em aberto e confirma a devolução', async () => {
    apiMock.get
      .mockResolvedValueOnce({ data: abertas })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [] })
    apiMock.patch.mockResolvedValueOnce({})
    const user = userEvent.setup()

    render(<Locacoes />)
    expect(await screen.findByText('Honda Civic')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Em aberto' }))
    expect(screen.getByText('Honda Civic')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Devolver' }))
    const dialogo = screen.getByRole('dialog')
    expect(within(dialogo).getByText(/Registrar a devolução/)).toBeInTheDocument()
    await user.click(within(dialogo).getByRole('button', { name: 'Confirmar devolução' }))

    expect(await screen.findByText(/Devolução de Honda Civic registrada com sucesso/)).toBeInTheDocument()
    expect(apiMock.patch).toHaveBeenCalledWith('/locacoes/7/devolucao')
  })
})
