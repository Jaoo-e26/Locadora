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

const veiculoAtualizado = { ...veiculos[0], marca: 'Toyota', modelo: 'Corolla Cross' }

describe('Veiculos', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(cleanup)

  it('mostra carregamento e lista os veículos', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos })
    render(<Veiculos />)
    expect(screen.getByText('Carregando veículos...')).toBeInTheDocument()
    expect(await screen.findByText('Toyota Corolla')).toBeInTheDocument()
    expect(screen.getByText('Honda Civic')).toBeInTheDocument()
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
  })

  it('mostra estado vazio e permite abrir cadastro', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] })
    const user = userEvent.setup()
    render(<Veiculos />)
    expect(await screen.findByText('Sua frota ainda está vazia')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cadastrar primeiro veículo' }))
    expect(screen.getByRole('heading', { name: 'Cadastrar veículo' })).toBeInTheDocument()
  })

  it('permite cadastrar veículo válido', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: [veiculos[0]] })
    apiMock.post.mockResolvedValueOnce({ data: veiculos[0] })
    const user = userEvent.setup()
    render(<Veiculos />)
    await user.click(await screen.findByRole('button', { name: 'Cadastrar primeiro veículo' }))
    await user.type(screen.getByLabelText('Placa'), 'ABC-1234')
    await user.type(screen.getByLabelText('Marca'), 'Toyota')
    await user.type(screen.getByLabelText('Modelo'), 'Corolla')
    await user.type(screen.getByLabelText('Ano'), '2024')
    await user.type(screen.getByLabelText('Valor da diária (R$)'), '150')
    await user.click(screen.getByRole('button', { name: 'Cadastrar veículo' }))
    await waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/veiculos', {
      placa: 'ABC-1234', marca: 'Toyota', modelo: 'Corolla', ano: 2024, valorDiaria: 150
    }))
    expect(await screen.findByText('Veículo cadastrado com sucesso!')).toBeInTheDocument()
  })

  it('impede salvar formulário inválido', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] })
    const user = userEvent.setup()
    render(<Veiculos />)
    await user.click(await screen.findByRole('button', { name: 'Cadastrar primeiro veículo' }))
    await user.click(screen.getByRole('button', { name: 'Cadastrar veículo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Informe a placa do veículo')
    expect(apiMock.post).not.toHaveBeenCalled()
  })

  it('permite editar veículo e salva atualização', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos }).mockResolvedValueOnce({ data: [veiculoAtualizado, veiculos[1]] })
    apiMock.put.mockResolvedValueOnce({ data: veiculoAtualizado })
    const user = userEvent.setup()
    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')
    await user.click(screen.getAllByRole('button', { name: 'Editar' })[0])
    const campoModelo = screen.getByLabelText('Modelo')
    await user.clear(campoModelo)
    await user.type(campoModelo, 'Corolla Cross')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    await waitFor(() => expect(apiMock.put).toHaveBeenCalledWith('/veiculos/1', expect.objectContaining({ modelo: 'Corolla Cross' })))
    expect(await screen.findByText('Veículo atualizado com sucesso!')).toBeInTheDocument()
  })

  it('confirma exclusão e mostra feedback de sucesso', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos }).mockResolvedValueOnce({ data: [veiculos[1]] })
    apiMock.delete.mockResolvedValueOnce({})
    const user = userEvent.setup()
    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')
    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0])
    const dialogo = screen.getByRole('dialog')
    await user.click(within(dialogo).getByRole('button', { name: 'Excluir' }))
    await waitFor(() => expect(apiMock.delete).toHaveBeenCalledWith('/veiculos/1'))
    expect(await screen.findByText(/excluído com sucesso/)).toBeInTheDocument()
  })
})
