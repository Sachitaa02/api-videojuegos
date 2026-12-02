import { User } from '../models/user.js'
import { HttpError } from '../middleware/errors.js'
import { hashPassword, verifyPassword } from '../security/passwords.js'
import { issueToken } from '../security/token.js'

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email }
}

export async function register(req, res) {
  const { name, email, password } = res.locals.body
  const passwordHash = await hashPassword(password)
  const user = await User.create({ name, email, passwordHash })

  return res.status(201).json({ user: publicUser(user) })
}

export function login(secret) {
  return async (req, res) => {
    const { email, password } = res.locals.body
    const user = await User.findOne({ email }).select('+passwordHash')

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new HttpError(401, 'Correo o contraseña incorrectos.')
    }

    const token = issueToken(user.id, secret)

    return res.json({ token, user: publicUser(user) })
  }
}
