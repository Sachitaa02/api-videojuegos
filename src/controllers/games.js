import { Game } from '../models/game.js'
import { HttpError } from '../middleware/errors.js'

function gameFilter({ params, userId }) {
  return { _id: params.id, owner: userId }
}

function requireGame(game) {
  if (!game) throw new HttpError(404, 'Videojuego inexistente.')
  return game
}

export async function listGames(req, res) {
  const games = await Game.find({ owner: res.locals.userId })
    .sort({ createdAt: -1, _id: -1 })
  return res.json(games)
}

export async function getGame(req, res) {
  const game = await Game.findOne(gameFilter(res.locals))
  return res.json(requireGame(game))
}

export async function createGame(req, res) {
  const game = await Game.create({ ...res.locals.body, owner: res.locals.userId })
  return res.location(`/api/games/${game.id}`).status(201).json(game)
}

export async function updateGame(req, res) {
  const game = await Game.findOneAndUpdate(
    gameFilter(res.locals),
    { $set: res.locals.body },
    { returnDocument: 'after', runValidators: true },
  )

  return res.json(requireGame(game))
}

export async function deleteGame(req, res) {
  const game = await Game.findOneAndDelete(gameFilter(res.locals))
  requireGame(game)
  return res.status(204).end()
}
