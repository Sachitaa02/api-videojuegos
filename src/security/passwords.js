import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const deriveKey = promisify(scrypt)
const keyLength = 64
const options = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 ** 2 }

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt, keyLength, options)
  return `${salt.toString('hex')}:${key.toString('hex')}`
}

export async function verifyPassword(password, storedHash) {
  const [salt, expected] = storedHash.split(':')
  const key = await deriveKey(password, Buffer.from(salt, 'hex'), keyLength, options)
  return timingSafeEqual(key, Buffer.from(expected, 'hex'))
}
