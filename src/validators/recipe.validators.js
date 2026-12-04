'use strict';

const { body, query, param } = require('express-validator');

const title = () =>
  body('title')
    .isString()
    .withMessage('Title must be a string')
    .bail()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters');

const description = () =>
  body('description')
    .isString()
    .withMessage('Description must be a string')
    .bail()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters');

const imageUrl = () =>
  body('imageUrl')
    .isString()
    .withMessage('Image URL must be a string')
    .bail()
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('Image URL must be a valid http(s) URL');

const prepTime = () =>
  body('prepTime')
    .isInt({ min: 1, max: 1440 })
    .withMessage('Prep time must be a whole number of minutes between 1 and 1440')
    .toInt();

const category = () =>
  body('category')
    .isString()
    .withMessage('Category must be a string')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters');

const steps = () =>
  body('steps')
    .isArray({ min: 1, max: 50 })
    .withMessage('Steps must be an array of 1 to 50 entries');

const stepEntries = () =>
  body('steps.*')
    .isString()
    .withMessage('Each step must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Each step must be between 1 and 500 characters');

const ingredients = () =>
  body('ingredients')
    .optional()
    .isArray({ max: 50 })
    .withMessage('Ingredients must be an array of at most 50 entries');

const ingredientEntries = () => [
  body('ingredients.*.name')
    .isString()
    .withMessage('Ingredient name must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 80 })
    .withMessage('Ingredient name must be between 1 and 80 characters'),
  body('ingredients.*.quantity')
    .isFloat({ gt: 0 })
    .withMessage('Ingredient quantity must be a number greater than 0')
    .toFloat(),
  body('ingredients.*.unit')
    .isString()
    .withMessage('Ingredient unit must be a string')
    .bail()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Ingredient unit must be between 1 and 20 characters'),
];

const createRecipeRules = [
  title(),
  description(),
  imageUrl(),
  prepTime(),
  category(),
  steps(),
  stepEntries(),
  ingredients(),
  ...ingredientEntries(),
];

const updateRecipeRules = [
  title().optional(),
  description().optional(),
  imageUrl().optional(),
  prepTime().optional(),
  category().optional(),
  body('steps').optional().isArray({ min: 1, max: 50 }).withMessage('Steps must be an array of 1 to 50 entries'),
  stepEntries(),
  ingredients(),
  ...ingredientEntries(),
];

const listRecipesRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
    .toInt(),
  query('maxPrepTime')
    .optional()
    .isInt({ min: 1, max: 1440 })
    .withMessage('maxPrepTime must be between 1 and 1440 minutes')
    .toInt(),
  query('q')
    .optional()
    .isString()
    .withMessage('Search term must be a string')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('category')
    .optional()
    .isString()
    .withMessage('Category must be a string')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters'),
];

const recipeIdRules = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Recipe id must be a positive integer')
    .toInt(),
];

module.exports = {
  createRecipeRules,
  updateRecipeRules,
  listRecipesRules,
  recipeIdRules,
};
