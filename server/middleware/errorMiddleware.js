const multer = require('multer');
const { getEnv } = require('../config/env');
const AppError = require('../utils/AppError');

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    const { MAX_FILE_SIZE_MB } = getEnv();
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = `File exceeds maximum allowed size of ${MAX_FILE_SIZE_MB} MB.`;
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'You can upload at most 5 files in a single request.';
    } else {
      message = `File upload error: ${err.message}`;
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors || {}).map((item) => item.message);
    message = errors[0] || 'Validation failed.';
    details = errors;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for "${err.path}".`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {});
    const fieldName = fields[0] || 'record';
    message = `A record with this ${fieldName} already exists.`;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please log in again.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  const { NODE_ENV } = getEnv();
  if (statusCode >= 500 && NODE_ENV !== 'test') {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(NODE_ENV === 'development' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = {
  notFound,
  errorHandler,
};
