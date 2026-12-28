import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/authRoutes.js'
import veiculoRoutes from './routes/veiculoRoutes.js'
import locacaoRoutes from './routes/locacaoRoutes.js'

const app = express()
const frontendOrigin = process.env.FRONTEND_URL

app.use(cors({
  origin: frontendOrigin ? [frontendOrigin] : true,
  credentials: true
}))
app.use(express.json())
app.use(cookieParser())

app.get('/saude', (_req, res) => res.json({ status: 'ok' }))
app.use('/auth', authRoutes)
app.use('/veiculos', veiculoRoutes)
app.use('/locacoes', locacaoRoutes)

app.use((erro: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(erro)
  res.status(500).json({ erro: 'Erro interno do servidor' })
})

export default app
