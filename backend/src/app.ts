import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import veiculoRoutes from './routes/veiculoRoutes.js'
import locacaoRoutes from './routes/locacaoRoutes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/saude', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/auth', authRoutes)
app.use('/veiculos', veiculoRoutes)
app.use('/locacoes', locacaoRoutes)

app.use((erro: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(erro)
  res.status(500).json({ erro: 'Erro interno do servidor' })
})

export default app
