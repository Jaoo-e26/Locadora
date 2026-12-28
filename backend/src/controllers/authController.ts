import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'

const COOKIE_NAME = 'locadora_session'
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000

function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: COOKIE_MAX_AGE }
}

export async function registrar(req: Request, res: Response): Promise<void> {
  const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : ''
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const senha = typeof req.body.senha === 'string' ? req.body.senha : ''
  if (nome.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || senha.length < 6) {
    res.status(400).json({ erro: 'Informe nome válido, email válido e senha com pelo menos 6 caracteres' }); return
  }
  const existente = await prisma.usuario.findUnique({ where: { email } })
  if (existente) { res.status(409).json({ erro: 'Email já cadastrado' }); return }
  const senhaHash = await bcrypt.hash(senha, 10)
  const usuario = await prisma.usuario.create({ data: { nome, email, senha: senhaHash }, select: { id: true, nome: true, email: true } })
  res.status(201).json(usuario)
}

export async function login(req: Request, res: Response): Promise<void> {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const senha = typeof req.body.senha === 'string' ? req.body.senha : ''
  if (!email || !senha) { res.status(400).json({ erro: 'Email e senha são obrigatórios' }); return }
  if (!process.env.JWT_SECRET) { res.status(500).json({ erro: 'Autenticação não configurada' }); return }
  const usuario = await prisma.usuario.findUnique({ where: { email } })
  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) { res.status(401).json({ erro: 'Credenciais inválidas' }); return }
  const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '1d' })
  res.cookie(COOKIE_NAME, token, cookieOptions())
  res.json({ usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } })
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
  res.status(204).send()
}

export async function sessao(req: Request & { usuarioId?: number }, res: Response): Promise<void> {
  const usuario = await prisma.usuario.findUnique({ where: { id: req.usuarioId }, select: { id: true, nome: true, email: true } })
  if (!usuario) { res.status(401).json({ erro: 'Sessão inválida' }); return }
  res.json({ usuario })
}
