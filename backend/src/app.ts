import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/authRoutes.js'
import veiculoRoutes from './routes/veiculoRoutes.js'
import locacaoRoutes from './routes/locacaoRoutes.js'

const app = express()
const frontendOrigins = (process.env.FRONTEND_URL || '').split(',').map((origin) => origin.trim()).filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    if (!origin || frontendOrigins.length === 0 || frontendOrigins.includes(origin)) {
      callback(null, true)
      return
    }
    callback(new Error('Origem não autorizada pelo CORS'))
  },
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
