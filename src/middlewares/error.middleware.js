const {
  registrarErrorCritico,
  registrarErrorValidacion
} = require('../utils/logger');

function errorMiddleware(error, req, res, next) {
  const estado = error.status || error.statusCode || 500;
  const mensaje = estado === 500
    ? 'Ocurrió un error interno del servidor'
    : error.message;

  if (estado === 500) {
    registrarErrorCritico(error);
  } else if (estado === 400 || estado === 409) {
    // JSON mal formado en el body: el campo fallido es "body"
    const campo = error.campo || (error.type === 'entity.parse.failed' ? 'body' : undefined);
    registrarErrorValidacion(error.message, campo);
  }

  res.status(estado).json({
    error: true,
    estado,
    mensaje
  });
}

module.exports = errorMiddleware;
