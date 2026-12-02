import { z } from 'zod'

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/.+/),
  JWT_SECRET: z.string().trim().min(32).refine(
    (secret) => secret !== 'REEMPLAZAR_CON_UN_SECRETO_ALEATORIO',
  ),
})

export function loadConfig() {
  const result = schema.safeParse(process.env)

  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.'))
    throw new Error(`Revisá la configuración de ${fields.join(', ')} en .env.`)
  }

  return result.data
}
