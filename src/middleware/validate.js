import { HttpError } from './errors.js'

export function validate(source, schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source])

    if (!result.success) {
      const details = result.error.issues.map(({ path, message }) => ({
        field: path.join('.') || source,
        message,
      }))
      return next(new HttpError(400, 'Datos inválidos.', details))
    }

    res.locals[source] = result.data
    return next()
  }
}
