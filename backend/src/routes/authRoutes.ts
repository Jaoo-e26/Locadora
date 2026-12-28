import { Router } from 'express'
import { registrar, login, logout, sessao } from '../controllers/authController.js'
import { autenticacao } from '../middlewares/autenticacao.js'

const router = Router()

router.post('/registro', registrar)
router.post('/login', login)
router.post('/logout', logout)
router.get('/sessao', autenticacao, sessao)

export default router
