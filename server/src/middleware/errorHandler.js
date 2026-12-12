const AppError = require('../utils/AppError');

const sendError = (res, statusCode, message, details = []) => res.status(statusCode).json({
  success: false,
  error: { message, details },
});

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => e.message);
    return sendError(res, 400, details[0] || 'Validation failed', details);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return sendError(res, 409, `A record with this ${field} already exists`, [`${field} must be unique`]);
  }

  if (err.name === 'CastError') {
    return sendError(res, 400, `Invalid ${err.path || 'identifier'}: ${err.value}`, ['Invalid identifier']);
  }

  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token', 401);
  } else if (err.name === 'TokenExpiredError') {
    error = new AppError('Authentication token has expired', 401);
  } else if (!err.statusCode && err instanceof AppError) {
    error = new AppError(err.message, 500);
  }

  const statusCode = error.statusCode || 500;
  const message = statusCode >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : error.message || 'Internal server error';

  if (statusCode >= 500) console.error(err);
  return sendError(res, statusCode, message, error.details || []);
};

module.exports = errorHandler;
