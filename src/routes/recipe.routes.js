'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const {
  createRecipeRules,
  updateRecipeRules,
  listRecipesRules,
  recipeIdRules,
} = require('../validators/recipe.validators');
const {
  listRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} = require('../controllers/recipe.controller');

const router = express.Router();

// Browsing recipes does not require an account.
router.get('/', listRecipesRules, validate, asyncHandler(listRecipes));
router.get('/:id', recipeIdRules, validate, asyncHandler(getRecipe));

router.post('/', requireAuth, createRecipeRules, validate, asyncHandler(createRecipe));
router.put('/:id', requireAuth, recipeIdRules, updateRecipeRules, validate, asyncHandler(updateRecipe));
router.delete('/:id', requireAuth, recipeIdRules, validate, asyncHandler(deleteRecipe));

module.exports = router;
