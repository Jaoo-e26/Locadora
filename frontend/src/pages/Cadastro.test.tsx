// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Cadastro from './Cadastro'
import api from '../services/api'

const navigateMock = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => navigateMock }
})
vi.mock('../services/api', () => ({ default: { post: vi.fn() } }))
const apiMock = api as unknown as { post: ReturnType<typeof vi.fn> }
function renderCadastro() { return render(<MemoryRouter><Cadastro /></MemoryRouter>) }
function preencher(nome = 'João Silva', email = 'joao@example.com', senha = '123456') {
  fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: nome } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: senha } })
}

describe('Cadastro', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(cleanup)
  it('renders registration fields', () => {
    renderCadastro()
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome completo')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
  })
  it('rejects short names', () => {
    renderCadastro(); preencher('A')
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/pelo menos 2 caracteres/)
    expect(apiMock.post).not.toHaveBeenCalled()
  })
  it('rejects invalid email', () => {
    renderCadastro(); preencher('João Silva', 'email-invalido')
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/email válido/)
    expect(apiMock.post).not.toHaveBeenCalled()
  })
  it('rejects short passwords', () => {
    renderCadastro(); preencher('João Silva', 'a@example.com', '123')
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/pelo menos 6 caracteres/)
    expect(apiMock.post).not.toHaveBeenCalled()
  })
  it('posts to /auth/registro and navigates to login on success', async () => {
    apiMock.post.mockResolvedValueOnce({ data: { id: 1 } })
    renderCadastro(); preencher('  João Silva  ', ' joao@example.com ')
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    await vi.waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/auth/registro', { nome: 'João Silva', email: 'joao@example.com', senha: '123456' }))
    expect(navigateMock).toHaveBeenCalledWith('/login', expect.objectContaining({ replace: true }))
  })
  it('shows API errors', async () => {
    apiMock.post.mockRejectedValueOnce({ response: { status: 409, data: { erro: 'Email já cadastrado' } } })
    renderCadastro(); preencher()
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email já cadastrado')
  })
})
