import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'
import { login, logout, registrar, sessao } from './authController.js'

vi.mock('bcryptjs', () => ({ default: { hash: vi.fn(), compare: vi.fn() } }))
vi.mock('jsonwebtoken', () => ({ default: { sign: vi.fn() } }))
vi.mock('../lib/prisma.js', () => ({ default: { usuario: { findUnique: vi.fn(), create: vi.fn() } } }))

type MockResponse = Response & { statusCode: number; body: unknown; cookieOptions?: unknown; cleared?: string }
function responseMock(): MockResponse {
  const res = {
    statusCode: 200, body: undefined, cookieOptions: undefined, cleared: undefined,
    status(code: number) { this.statusCode = code; return this },
    json(body: unknown) { this.body = body; return this },
    cookie(_name: string, _value: string, options: unknown) { this.cookieOptions = options; return this },
    clearCookie(name: string) { this.cleared = name; return this },
    send() { return this }
  }
  return res as unknown as MockResponse
}
function request(body: unknown = {}, extra: Record<string, unknown> = {}): Request {
  return { body, ...extra } as Request
}

const prismaMock = prisma as unknown as { usuario: { findUnique: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> } }
const bcryptMock = bcrypt as unknown as { hash: ReturnType<typeof vi.fn>; compare: ReturnType<typeof vi.fn> }
const jwtMock = jwt as unknown as { sign: ReturnType<typeof vi.fn> }

describe('authController cookie sessions', () => {
  beforeEach(() => { vi.clearAllMocks(); process.env.JWT_SECRET = 'test-secret'; process.env.NODE_ENV = 'test' })

  it('registers with normalized email and hashed password', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(null)
    bcryptMock.hash.mockResolvedValue('hashed')
    prismaMock.usuario.create.mockResolvedValue({ id: 1, nome: 'João Silva', email: 'joao@example.com' })
    const res = responseMock()
    await registrar(request({ nome: ' João Silva ', email: ' JOAO@example.com ', senha: '123456' }), res)
    expect(prismaMock.usuario.create).toHaveBeenCalledWith(expect.objectContaining({ data: { nome: 'João Silva', email: 'joao@example.com', senha: 'hashed' } }))
    expect(res.statusCode).toBe(201)
  })

  it('rejects invalid registration before touching the database', async () => {
    const res = responseMock()
    await registrar(request({ nome: 'A', email: 'bad', senha: '1' }), res)
    expect(res.statusCode).toBe(400)
    expect(prismaMock.usuario.findUnique).not.toHaveBeenCalled()
  })

  it('sets an HttpOnly cookie and never returns the JWT in the response body', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({ id: 7, nome: 'João', email: 'joao@example.com', senha: 'hash' })
    bcryptMock.compare.mockResolvedValue(true)
    jwtMock.sign.mockReturnValue('signed-token')
    const res = responseMock()
    await login(request({ email: 'JOAO@example.com', senha: 'secret' }), res)
    expect(res.cookieOptions).toEqual(expect.objectContaining({ httpOnly: true, sameSite: 'lax' }))
    expect(res.body).toEqual({ usuario: { id: 7, nome: 'João', email: 'joao@example.com' } })
    expect(JSON.stringify(res.body)).not.toContain('signed-token')
  })

  it('clears the session cookie on logout', () => {
    const res = responseMock()
    logout(request(), res)
    expect(res.cleared).toBe('locadora_session')
    expect(res.statusCode).toBe(204)
  })

  it('returns the current user for a valid authenticated session', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue({ id: 7, nome: 'João', email: 'joao@example.com' })
    const res = responseMock()
    await sessao(request({}, { usuarioId: 7 }), res)
    expect(res.body).toEqual({ usuario: { id: 7, nome: 'João', email: 'joao@example.com' } })
  })
})
