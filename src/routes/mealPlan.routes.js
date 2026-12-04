'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const {
  createMealPlanRules,
  updateMealPlanRules,
  mealPlanIdRules,
  listMealPlanRules,
} = require('../validators/mealPlan.validators');
const {
  listMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
} = require('../controllers/mealPlan.controller');

const router = express.Router();

// A meal plan belongs to the signed-in user only.
router.use(requireAuth);

router.get('/', listMealPlanRules, validate, asyncHandler(listMealPlans));
router.post('/', createMealPlanRules, validate, asyncHandler(createMealPlan));
router.put('/:id', mealPlanIdRules, updateMealPlanRules, validate, asyncHandler(updateMealPlan));
router.delete('/:id', mealPlanIdRules, validate, asyncHandler(deleteMealPlan));

module.exports = router;
