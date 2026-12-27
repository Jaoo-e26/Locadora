import { Request, Response } from 'express'
import prisma from '../lib/prisma.js'
import { normalizarDados, validarDados } from '../lib/validacao.js'

export async function cadastrarVeiculo(req: Request, res: Response): Promise<void> {
  const dados = normalizarDados(req.body)
  const erroValidacao = validarDados(dados)

  if (erroValidacao) {
    res.status(400).json({ erro: erroValidacao })
    return
  }

  const existente = await prisma.veiculo.findUnique({ where: { placa: dados.placa } })

  if (existente) {
    res.status(409).json({ erro: 'Placa já cadastrada' })
    return
  }

  const veiculo = await prisma.veiculo.create({ data: dados })

  res.status(201).json(veiculo)
}

export async function listarVeiculos(req: Request, res: Response): Promise<void> {
  const { status } = req.query

  const veiculos = await prisma.veiculo.findMany({
    where: status === 'DISPONIVEL' || status === 'ALUGADO' ? { status } : {},
    orderBy: { id: 'asc' }
  })

  res.json(veiculos)
}

export async function buscarVeiculo(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id)

  if (Number.isNaN(id)) {
    res.status(400).json({ erro: 'Id inválido' })
    return
  }

  const veiculo = await prisma.veiculo.findUnique({ where: { id } })

  if (!veiculo) {
    res.status(404).json({ erro: 'Veículo não encontrado' })
    return
  }

  res.json(veiculo)
}

export async function atualizarVeiculo(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id)

  if (Number.isNaN(id)) {
    res.status(400).json({ erro: 'Id inválido' })
    return
  }

  const dados = normalizarDados(req.body)
  const erroValidacao = validarDados(dados)

  if (erroValidacao) {
    res.status(400).json({ erro: erroValidacao })
    return
  }

  const veiculo = await prisma.veiculo.findUnique({ where: { id } })

  if (!veiculo) {
    res.status(404).json({ erro: 'Veículo não encontrado' })
    return
  }

  const placaEmUso = await prisma.veiculo.findFirst({
    where: { placa: dados.placa, id: { not: id } }
  })

  if (placaEmUso) {
    res.status(409).json({ erro: 'Placa já cadastrada em outro veículo' })
    return
  }

  const atualizado = await prisma.veiculo.update({
    where: { id },
    data: dados
  })

  res.json(atualizado)
}

export async function excluirVeiculo(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id)

  if (Number.isNaN(id)) {
    res.status(400).json({ erro: 'Id inválido' })
    return
  }

  const veiculo = await prisma.veiculo.findUnique({
    where: { id },
    include: { _count: { select: { locacoes: true } } }
  })

  if (!veiculo) {
    res.status(404).json({ erro: 'Veículo não encontrado' })
    return
  }

  if (veiculo.status === 'ALUGADO') {
    res.status(409).json({ erro: 'Não é possível excluir um veículo alugado' })
    return
  }

  if (veiculo._count.locacoes > 0) {
    res.status(409).json({ erro: 'Não é possível excluir um veículo com locações registradas' })
    return
  }

  await prisma.veiculo.delete({ where: { id } })

  res.status(204).send()
}
