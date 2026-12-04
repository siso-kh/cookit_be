'use strict';

const { body, param, query } = require('express-validator');

const name = () =>
  body('name')
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 80 })
    .withMessage('Name must be between 1 and 80 characters');

const quantity = () =>
  body('quantity')
    .isFloat({ gt: 0 })
    .withMessage('Quantity must be a number greater than 0')
    .toFloat();

const unit = () =>
  body('unit')
    .isString()
    .withMessage('Unit must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Unit must be between 1 and 20 characters');

const createPantryRules = [name(), quantity(), unit()];

const updatePantryRules = [name().optional(), quantity().optional(), unit().optional()];

const pantryIdRules = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Pantry item id must be a positive integer')
    .toInt(),
];

const listPantryRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
    .toInt(),
  query('q')
    .optional()
    .isString()
    .withMessage('Search term must be a string')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
];

module.exports = {
  createPantryRules,
  updatePantryRules,
  pantryIdRules,
  listPantryRules,
};
