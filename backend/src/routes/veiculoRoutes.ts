import { Router } from 'express'
import { autenticacao } from '../middlewares/autenticacao.js'
import {
  cadastrarVeiculo,
  listarVeiculos,
  buscarVeiculo,
  atualizarVeiculo,
  excluirVeiculo
} from '../controllers/veiculoController.js'

const router = Router()

router.use(autenticacao)

router.post('/', cadastrarVeiculo)
router.get('/', listarVeiculos)
router.get('/:id', buscarVeiculo)
router.put('/:id', atualizarVeiculo)
router.delete('/:id', excluirVeiculo)

export default router
