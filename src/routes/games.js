import { Router } from 'express'
import { createGame, deleteGame, getGame, listGames, updateGame } from '../controllers/games.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { gameBody, gameParams, gamePatch } from '../validation/games.js'

export function gameRoutes(secret) {
  const router = Router()
  const validateId = validate('params', gameParams)

  router.use(requireAuth(secret))
  router.route('/')
    .get(listGames)
    .post(validate('body', gameBody), createGame)

  router.route('/:id')
    .all(validateId)
    .get(getGame)
    .put(validate('body', gameBody), updateGame)
    .patch(validate('body', gamePatch), updateGame)
    .delete(deleteGame)

  return router
}
