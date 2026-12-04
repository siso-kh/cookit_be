'use strict';

const { validationResult } = require('express-validator');

/**
 * Turns express-validator failures into the API error shape:
 * { message, errors: [{ field, message }] }
 */
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(400).json({
    message: 'Validation failed',
    errors: result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    })),
  });
};
