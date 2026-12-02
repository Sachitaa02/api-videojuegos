export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export function notFound(req, res, next) {
  next(new HttpError(404, 'Ruta inexistente.'))
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof HttpError) {
    const body = { message: error.message }
    if (error.details) body.details = error.details
    return res.status(error.status).json(body)
  }

  if (error.code === 11000 && error.keyPattern?.email) {
    return res.status(409).json({ message: 'El correo ya está registrado.' })
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Datos inválidos.' })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo debe contener JSON válido.' })
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'El cuerpo supera el tamaño permitido.' })
  }

  if ([400, 415].includes(error.status)) {
    return res.status(error.status).json({ message: 'Formato de solicitud inválido.' })
  }

  console.error('Error interno de la API:', error.name)
  return res.status(500).json({ message: 'Error interno del servidor.' })
}
