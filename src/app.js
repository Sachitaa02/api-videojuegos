import express from 'express'
import { handleError, notFound } from './middleware/errors.js'
import { authRoutes } from './routes/auth.js'

export function createApp(config) {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
  app.use('/api/auth', authRoutes(config.JWT_SECRET))
  app.use(notFound)
  app.use(handleError)

  return app
}
