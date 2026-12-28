import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'

const COOKIE_NAME = 'locadora_session'
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: COOKIE_MAX_AGE
  }
}

export async function registrar(req: Request, res: Response): Promise<void> {
  const { nome, email, senha } = req.body

  if (!nome || !email || !senha) {
    res.status(400).json({ erro: 'Nome, email e senha são obrigatórios' })
    return
  }

  const existente = await prisma.usuario.findUnique({ where: { email } })

  if (existente) {
    res.status(409).json({ erro: 'Email já cadastrado' })
    return
  }

  const senhaHash = await bcrypt.hash(senha, 10)

  const usuario = await prisma.usuario.create({
    data: { nome, email, senha: senhaHash },
    select: { id: true, nome: true, email: true }
  })

  res.status(201).json(usuario)
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, senha } = req.body

  if (!email || !senha) {
    res.status(400).json({ erro: 'Email e senha são obrigatórios' })
    return
  }

  const usuario = await prisma.usuario.findUnique({ where: { email } })

  if (!usuario) {
    res.status(401).json({ erro: 'Credenciais inválidas' })
    return
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senha)

  if (!senhaValida) {
    res.status(401).json({ erro: 'Credenciais inválidas' })
    return
  }

  const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET as string, {
    expiresIn: '1d'
  })

  res.cookie(COOKIE_NAME, token, cookieOptions())
  res.json({ usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } })
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/' 
  })
  res.status(204).send()
}

export function sessao(req: Request & { usuarioId?: number }, res: Response): void {
  void prisma.usuario.findUnique({
    where: { id: req.usuarioId },
    select: { id: true, nome: true, email: true }
  }).then((usuario) => {
    if (!usuario) {
      res.status(401).json({ erro: 'Sessão inválida' })
      return
    }
    res.json({ usuario })
  }).catch(() => {
    res.status(500).json({ erro: 'Não foi possível validar a sessão' })
  })
}
