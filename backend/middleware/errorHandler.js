export function notFound(req, res) {
  res.status(404).json({ message: `Route introuvable: ${req.originalUrl}` })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error('[API Error]', err)
  const status = err.status || 500
  res.status(status).json({
    message: err.message || 'Erreur interne du serveur.',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
}
