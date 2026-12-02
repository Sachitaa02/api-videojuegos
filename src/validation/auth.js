import { z } from 'zod'

const credentials = {
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(8).max(128),
}

export const registerBody = z.strictObject({
  name: z.string().trim().min(2).max(80),
  ...credentials,
})

export const loginBody = z.strictObject(credentials)
