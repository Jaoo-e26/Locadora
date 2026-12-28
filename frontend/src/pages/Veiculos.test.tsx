// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import Veiculos from './Veiculos'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }))
const apiMock = api as unknown as { get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> }
const veiculo = { id: 1, placa: 'ABC-1234', marca: 'Toyota', modelo: 'Corolla', ano: 2024, valorDiaria: '150.00', status: 'DISPONIVEL' }

describe('Veiculos dialog accessibility', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(cleanup)

  it('focuses inside delete dialog, traps Tab and restores focus to opener when closed', async () => {
    apiMock.get.mockResolvedValueOnce({ data: [veiculo] })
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
    await vi.waitFor(() => expect(opener).toHaveFocus())
  })
})
