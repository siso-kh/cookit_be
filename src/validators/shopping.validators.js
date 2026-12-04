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
    .optional({ nullable: true })
    .isString()
    .withMessage('Unit must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Unit must be between 1 and 20 characters');

const checked = () =>
  body('checked').optional().isBoolean().withMessage('Checked must be a boolean').toBoolean();

const createShoppingRules = [name(), quantity(), unit(), checked()];

const updateShoppingRules = [
  name().optional(),
  quantity().optional(),
  unit(),
  checked(),
];

const shoppingIdRules = [
  param('id').isInt({ min: 1 }).withMessage('Shopping item id must be a positive integer').toInt(),
];

const listShoppingRules = [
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
  query('checked')
    .optional()
    .isBoolean()
    .withMessage('Checked must be true or false')
    .toBoolean(),
];

module.exports = {
  createShoppingRules,
  updateShoppingRules,
  shoppingIdRules,
  listShoppingRules,
};
