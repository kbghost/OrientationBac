import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'
import { connectDB } from './config/db.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

import authRoutes from './routes/auth.routes.js'
import simulationRoutes from './routes/simulation.routes.js'
import paymentRoutes from './routes/payment.routes.js'
import universitesRoutes from './routes/universites.routes.js'
import simulateurPremiumRoutes from './routes/simulateurPremium.routes.js'

dotenv.config()

const app = express()

// --- Sécurité de base ---
app.use(helmet())
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
)
app.use(express.json({ limit: '1mb' }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

// Limite le nombre de requêtes par IP (anti-abus / anti-bruteforce)
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 })
app.use('/api', limiter)

// --- Routes ---
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'orientation-benin-api' }))
app.use('/api/auth', authRoutes)
app.use('/api/simulations', simulationRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/universites', universitesRoutes)
app.use('/api/simulateur', simulateurPremiumRoutes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

async function start() {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`[API] Orientation Bénin backend démarré sur le port ${PORT}`)
  })
}

start()
