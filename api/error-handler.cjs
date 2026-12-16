module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const candidato = err.status ?? err.statusCode;
  const estado = Number.isInteger(candidato) && candidato >= 400 && candidato <= 599
    ? candidato
    : 500;

  const error = estado < 500 ? 'Solicitud no válida' : 'Error interno del servidor';
  return res.status(estado).json({ error });
};
