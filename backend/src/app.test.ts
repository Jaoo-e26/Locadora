import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('./lib/prisma.js', () => ({ default: {} }))

import app from './app.js'

let server: ReturnType<typeof app.listen>
let baseUrl = ''

beforeAll(async () => {
  server = app.listen(0)
  await new Promise<void>((resolve) => server.once('listening', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Test server did not bind to a TCP port')
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

describe('HTTP API basics', () => {
  it('returns a healthy status from /saude without connecting to the database', async () => {
    const response = await fetch(`${baseUrl}/saude`)
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({ status: 'ok' })
  })

  it('requires a cookie or bearer token for vehicle routes', async () => {
    const response = await fetch(`${baseUrl}/veiculos`)
    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ erro: 'Token não informado' })
  })

  it('requires a cookie or bearer token for rental routes', async () => {
    const response = await fetch(`${baseUrl}/locacoes`)
    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ erro: 'Token não informado' })
  })

  it('returns a JSON error when a route receives an invalid bearer token', async () => {
    const response = await fetch(`${baseUrl}/veiculos/abc`, {
      headers: { Authorization: 'Bearer invalid-token' }
    })
    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ erro: 'Token inválido ou expirado' })
  })

  it('accepts CORS preflight from the configured frontend origin with credentials', async () => {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type'
      }
    })
    expect(response.headers.get('access-control-allow-credentials')).toBe('true')
    expect(response.headers.get('access-control-allow-origin')).toBe('http://localhost:5173')
  })
})
