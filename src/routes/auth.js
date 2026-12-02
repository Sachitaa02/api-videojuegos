import { Router } from 'express'
import { register, login } from '../controllers/auth.js'
import { validate } from '../middleware/validate.js'
import { loginBody, registerBody } from '../validation/auth.js'

export function authRoutes(secret) {
  const router = Router()

  router.post('/register', validate('body', registerBody), register)
  router.post('/login', validate('body', loginBody), login(secret))

  return router
}
