'use strict';

const { env, isProduction } = require('../config/env');

/**
 * Application error with an HTTP status and optional field errors.
 */
class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    if (errors) this.errors = errors;
  }
}

/* eslint-disable no-unused-vars */
module.exports = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors;

  // Body parser: malformed JSON
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  }

  // Body parser: payload too large
  if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body too large';
  }

  // Multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'File too large';
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    status = 400;
    message = 'Unexpected file field';
  }

  // Prisma known request errors
  if (err.code === 'P2002') {
    status = 409;
    message = 'Resource already exists';
  } else if (err.code === 'P2025') {
    status = 404;
    message = 'Resource not found';
  } else if (err.code === 'P2003') {
    status = 400;
    message = 'Related record does not exist';
  }

  if (status >= 500 && isProduction) {
    message = 'Internal server error';
  }

  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, err);
  }

  const body = { message };
  if (errors && errors.length) body.errors = errors;

  res.status(status).json(body);
};

module.exports.ApiError = ApiError;
