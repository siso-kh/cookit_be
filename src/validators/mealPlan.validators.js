'use strict';

const { body, param, query } = require('express-validator');

const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

const isCalendarDate = (value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const toCalendarDate = (value) => new Date(`${value}T00:00:00.000Z`);

const dateRule = (field, chain) =>
  chain
    .isString()
    .withMessage('Date must be a string')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must use the YYYY-MM-DD format')
    .bail()
    .custom(isCalendarDate)
    .withMessage('Date must be a valid calendar date')
    .customSanitizer(toCalendarDate);

const mealTypeRule = (chain) =>
  chain
    .customSanitizer((value) => (typeof value === 'string' ? value.toUpperCase() : value))
    .isIn(MEAL_TYPES)
    .withMessage(`Meal type must be one of ${MEAL_TYPES.join(', ')}`);

const recipeIdRule = (chain) =>
  chain.isInt({ min: 1 }).withMessage('Recipe id must be a positive integer').toInt();

const createMealPlanRules = [
  recipeIdRule(body('recipeId')),
  dateRule('date', body('date')),
  mealTypeRule(body('mealType')),
];

const updateMealPlanRules = [
  recipeIdRule(body('recipeId').optional()),
  dateRule('date', body('date').optional()),
  mealTypeRule(body('mealType').optional()),
];

const mealPlanIdRules = [
  param('id').isInt({ min: 1 }).withMessage('Meal plan id must be a positive integer').toInt(),
];

const listMealPlanRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
    .toInt(),
  dateRule('start', query('start').optional()),
  dateRule('end', query('end').optional()),
  query('end').custom((value, { req }) => {
    if (req.query.start && req.query.end && req.query.end < req.query.start) {
      throw new Error('End date must not be before start date');
    }
    return true;
  }),
];

module.exports = {
  MEAL_TYPES,
  createMealPlanRules,
  updateMealPlanRules,
  mealPlanIdRules,
  listMealPlanRules,
};
