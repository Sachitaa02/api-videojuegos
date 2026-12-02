import { z } from 'zod'

export const gameBody = z.strictObject({
  title: z.string().trim().min(1).max(120),
  genre: z.string().trim().min(1).max(60),
  platform: z.string().trim().min(1).max(60),
  releaseYear: z.number().int().min(1950).max(2100),
})

export const gamePatch = gameBody.partial().refine(
  (body) => Object.keys(body).length > 0,
  'Enviá al menos un campo para actualizar.',
)

export const gameParams = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'El ID debe ser un ObjectId válido.'),
})
