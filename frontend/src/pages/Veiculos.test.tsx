// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Veiculos from './Veiculos'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

const apiMock = api as unknown as {
  get: ReturnType<typeof vi.fn>
  post: ReturnType<typeof vi.fn>
  put: ReturnType<typeof vi.fn>
  delete: ReturnType<typeof vi.fn>
}

const veiculos = [
  { id: 1, placa: 'ABC-1234', marca: 'Toyota', modelo: 'Corolla', ano: 2024, valorDiaria: '150.00', status: 'DISPONIVEL' },
  { id: 2, placa: 'XYZ-9876', marca: 'Honda', modelo: 'Civic', ano: 2023, valorDiaria: '120.00', status: 'ALUGADO' }
]

describe('Veiculos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('mostra o carregamento e depois a lista de veículos', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos })

    render(<Veiculos />)

    expect(screen.getByText('Carregando veículos...')).toBeInTheDocument()
    expect(await screen.findByText('Toyota Corolla')).toBeInTheDocument()
    expect(screen.getByText('Honda Civic')).toBeInTheDocument()
    expect(screen.getByText('Mostrando 2 de 2 veículos')).toBeInTheDocument()
  })

  it('filtra veículos pela busca e pelo status', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos })
    const user = userEvent.setup()

    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')

    await user.type(screen.getByLabelText('Buscar veículos'), 'civic')
    expect(screen.queryByText('Toyota Corolla')).not.toBeInTheDocument()
    expect(screen.getByText('Honda Civic')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Buscar veículos'))
    await user.click(screen.getByRole('button', { name: 'Disponíveis' }))
    expect(screen.queryByText('Honda Civic')).not.toBeInTheDocument()
    expect(screen.getByText('Toyota Corolla')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Alugados' }))
    expect(screen.getByText('Honda Civic')).toBeInTheDocument()
    expect(screen.queryByText('Toyota Corolla')).not.toBeInTheDocument()
  })

  it('mostra estado vazio quando não há veículos cadastrados', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] })

    render(<Veiculos />)

    expect(await screen.findByText('Sua frota ainda está vazia')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cadastrar primeiro veículo' })).toBeInTheDocument()
  })

  it('mostra erro de carregamento e permite tentar novamente', async () => {
    apiMock.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: veiculos })
    const user = userEvent.setup()

    render(<Veiculos />)

    expect(await screen.findByText('Não foi possível carregar os veículos')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('Toyota Corolla')).toBeInTheDocument()
  })

  it('pede confirmação antes de excluir um veículo', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos }).mockResolvedValueOnce({ data: [veiculos[1]] })
    apiMock.delete.mockResolvedValueOnce({})
    const user = userEvent.setup()

    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')

    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0])

    const dialogo = screen.getByRole('dialog')
    expect(within(dialogo).getByText(/Tem certeza/)).toBeInTheDocument()

    await user.click(within(dialogo).getByRole('button', { name: 'Excluir' }))

    await waitFor(() => expect(apiMock.delete).toHaveBeenCalledWith('/veiculos/1'))
    expect(await screen.findByText(/excluído com sucesso/)).toBeInTheDocument()
  })
})
