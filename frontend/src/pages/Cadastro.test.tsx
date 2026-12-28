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
  return {
    ...actual,
    useNavigate: () => navigateMock
  }
})

vi.mock('../services/api', () => ({ default: { post: vi.fn() } }))

const apiMock = api as unknown as { post: ReturnType<typeof vi.fn> }

function renderCadastro() {
  return render(<MemoryRouter><Cadastro /></MemoryRouter>)
}

describe('Cadastro', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  afterEach(cleanup)

  it('renders the registration form', () => {
    renderCadastro()
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome completo')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
  })

  it('rejects a name shorter than two characters without calling the API', () => {
    renderCadastro()
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'A' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@example.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/pelo menos 2 caracteres/)
    expect(apiMock.post).not.toHaveBeenCalled()
  })

  it('rejects a short password without calling the API', () => {
    renderCadastro()
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'João' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@example.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/pelo menos 6 caracteres/)
    expect(apiMock.post).not.toHaveBeenCalled()
  })

  it('posts to /auth/registro and navigates to login on success', async () => {
    apiMock.post.mockResolvedValueOnce({ data: { id: 1 } })
    renderCadastro()
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: '  João Silva  ' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: ' joao@example.com ' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    await vi.waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/auth/registro', {
      nome: 'João Silva', email: 'joao@example.com', senha: '123456'
    }))
    expect(navigateMock).toHaveBeenCalledWith('/login', expect.objectContaining({ replace: true }))
  })

  it('shows the API error when registration fails', async () => {
    apiMock.post.mockRejectedValueOnce({ response: { status: 409, data: { erro: 'Email já cadastrado' } } })
    renderCadastro()
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'João Silva' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'joao@example.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email já cadastrado')
  })
})
