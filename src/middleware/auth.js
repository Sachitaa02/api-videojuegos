import { HttpError } from './errors.js'
import { verifyToken } from '../security/token.js'

export function requireAuth(secret) {
  return (req, res, next) => {
    const match = req.get('authorization')?.match(/^Bearer ([^\s]+)$/i)
    if (!match) return next(new HttpError(401, 'Enviá un token Bearer válido.'))

    const userId = verifyToken(match[1], secret)
    if (!userId) return next(new HttpError(401, 'Token inválido o vencido.'))

    res.locals.userId = userId
    return next()
  }
}
