// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Veiculos from './Veiculos'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }))
const apiMock = api as unknown as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> }
const veiculos = [
  { id: 1, placa: 'ABC-1234', marca: 'Toyota', modelo: 'Corolla', ano: 2024, valorDiaria: '150.00', status: 'DISPONIVEL' },
  { id: 2, placa: 'XYZ-9876', marca: 'Honda', modelo: 'Civic', ano: 2023, valorDiaria: '120.00', status: 'ALUGADO' }
]
const veiculoAtualizado = { ...veiculos[0], modelo: 'Corolla Cross' }

describe('Veiculos', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(cleanup)

  it('shows loading and then the vehicle list', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos })
    render(<Veiculos />)
    expect(screen.getByText('Carregando veículos...')).toBeInTheDocument()
    expect(await screen.findByText('Toyota Corolla')).toBeInTheDocument()
    expect(screen.getByText('Honda Civic')).toBeInTheDocument()
    expect(screen.getByText('Mostrando 2 de 2 veículos')).toBeInTheDocument()
  })

  it('filters vehicles by search and status', async () => {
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

  it('shows empty state and lets user open vehicle creation', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] })
    const user = userEvent.setup()
    render(<Veiculos />)
    expect(await screen.findByText('Sua frota ainda está vazia')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cadastrar primeiro veículo' }))
    expect(screen.getByRole('heading', { name: 'Cadastrar veículo' })).toBeInTheDocument()
  })

  it('creates a valid vehicle', async () => {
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
    await waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/veiculos', { placa: 'ABC-1234', marca: 'Toyota', modelo: 'Corolla', ano: 2024, valorDiaria: 150 }))
    expect(await screen.findByText('Veículo cadastrado com sucesso!')).toBeInTheDocument()
  })

  it('rejects invalid vehicle form without calling API', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [] })
    const user = userEvent.setup()
    render(<Veiculos />)
    await user.click(await screen.findByRole('button', { name: 'Cadastrar primeiro veículo' }))
    await user.click(screen.getByRole('button', { name: 'Cadastrar veículo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Informe a placa do veículo')
    expect(apiMock.post).not.toHaveBeenCalled()
  })

  it('edits a vehicle and saves the update', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos }).mockResolvedValueOnce({ data: [veiculoAtualizado, veiculos[1]] })
    apiMock.put.mockResolvedValueOnce({ data: veiculoAtualizado })
    const user = userEvent.setup()
    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')
    await user.click(screen.getAllByRole('button', { name: 'Editar' })[0])
    const model = screen.getByLabelText('Modelo')
    await user.clear(model)
    await user.type(model, 'Corolla Cross')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))
    await waitFor(() => expect(apiMock.put).toHaveBeenCalledWith('/veiculos/1', expect.objectContaining({ modelo: 'Corolla Cross' })))
    expect(await screen.findByText('Veículo atualizado com sucesso!')).toBeInTheDocument()
  })

  it('confirms deletion and shows success feedback', async () => {
    apiMock.get.mockResolvedValueOnce({ data: veiculos }).mockResolvedValueOnce({ data: [veiculos[1]] })
    apiMock.delete.mockResolvedValueOnce({})
    const user = userEvent.setup()
    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')
    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0])
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(/Tem certeza/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Excluir' }))
    await waitFor(() => expect(apiMock.delete).toHaveBeenCalledWith('/veiculos/1'))
    expect(await screen.findByText(/excluído com sucesso/)).toBeInTheDocument()
  })

  it('traps focus in delete dialog and restores focus to the opener', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [veiculos[0]] })
    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')
    const opener = screen.getByRole('button', { name: 'Excluir' })
    opener.focus()
    fireEvent.click(opener)
    const dialog = screen.getByRole('dialog')
    const cancel = within(dialog).getByRole('button', { name: 'Cancelar' })
    const confirm = within(dialog).getByRole('button', { name: 'Excluir' })
    expect(cancel).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(confirm).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(cancel).toHaveFocus()
    fireEvent.click(cancel)
    await waitFor(() => expect(opener).toHaveFocus())
  })

  it('closes delete dialog with Escape and restores opener focus', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [veiculos[0]] })
    render(<Veiculos />)
    await screen.findByText('Toyota Corolla')
    const opener = screen.getByRole('button', { name: 'Excluir' })
    opener.focus()
    fireEvent.click(opener)
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(opener).toHaveFocus())
  })
})
