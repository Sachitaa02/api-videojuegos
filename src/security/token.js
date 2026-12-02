import { createHmac, timingSafeEqual } from 'node:crypto'

const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
const expiresInSeconds = 3600

function sign(content, secret) {
  return createHmac('sha256', secret).update(content).digest('base64url')
}

export function issueToken(userId, secret) {
  const iat = Math.floor(Date.now() / 1000)
  const claims = JSON.stringify({ sub: userId, iat, exp: iat + expiresInSeconds })
  const content = `${header}.${Buffer.from(claims).toString('base64url')}`
  return `${content}.${sign(content, secret)}`
}

export function verifyToken(token, secret) {
  const parts = token.match(/^([\w-]+)\.([\w-]+)\.([\w-]{43})$/)
  if (!parts || parts[1] !== header) return null

  const [, tokenHeader, claims, signature] = parts
  const expected = sign(`${tokenHeader}.${claims}`, secret)
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null

  try {
    const { sub, exp } = JSON.parse(Buffer.from(claims, 'base64url').toString('utf8'))
    if (!Number.isInteger(exp) || exp <= Math.floor(Date.now() / 1000)) return null
    return typeof sub === 'string' && /^[a-f\d]{24}$/i.test(sub) ? sub : null
  } catch {
    return null
  }
}
