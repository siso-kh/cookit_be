'use strict';

const { param, query } = require('express-validator');

const recipeIdRules = [
  param('recipeId')
    .isInt({ min: 1 })
    .withMessage('Recipe id must be a positive integer')
    .toInt(),
];

const listFavoriteRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
    .toInt(),
];

module.exports = { recipeIdRules, listFavoriteRules };
