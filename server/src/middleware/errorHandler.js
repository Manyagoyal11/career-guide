import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', `No API route for ${req.method} ${req.path}.`));
}

function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  }
  if (err.type === 'entity.too.large') {
    return new AppError(413, 'BODY_TOO_LARGE', 'The request is too large.');
  }
  if (err.name === 'MongooseServerSelectionError' || err.name === 'MongoNetworkError') {
    return new AppError(503, 'DB_UNAVAILABLE', 'The database is not reachable. Try again in a minute.');
  }
  return null;
}

/** The one place where every error becomes a response. Express needs all 4 arguments. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let known = toAppError(err);
  if (!known || known.status === 503) {
    console.error(`[error] ${req.method} ${req.path}`, err);
  }
  known ??= new AppError(500, 'SERVER_ERROR', 'Something broke on the server. Try again.');

  res.status(known.status).json({
    error: { code: known.code, message: known.message, ...(known.fields && { fields: known.fields }) },
  });
}
