import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface RequisicaoAutenticada extends Request {
  usuarioId?: number
}

export function autenticacao(req: RequisicaoAutenticada, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.locadora_session as string | undefined
  const cabecalho = req.headers.authorization
  const bearerToken = cabecalho?.startsWith('Bearer ') ? cabecalho.slice(7) : undefined
  const token = cookieToken || bearerToken

  if (!token) {
    res.status(401).json({ erro: 'Token não informado' })
    return
  }
  if (!process.env.JWT_SECRET) {
    res.status(500).json({ erro: 'Autenticação não configurada' })
    return
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET) as { id: number }
    if (!Number.isInteger(payload.id) || payload.id <= 0) throw new Error('Invalid user id')
    req.usuarioId = payload.id
    next()
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' })
  }
}
