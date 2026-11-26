const createError = require('http-errors');

function notFound(req, res, next) {
  next(createError(404, 'La ruta solicitada no existe'));
}

module.exports = notFound;