'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const { recipeIdRules, listFavoriteRules } = require('../validators/favorite.validators');
const {
  addFavorite,
  removeFavorite,
  listFavorites,
} = require('../controllers/favorite.controller');

const router = express.Router();

// Every favorites route belongs to the signed-in user.
router.use(requireAuth);

router.get('/', listFavoriteRules, validate, asyncHandler(listFavorites));
router.post('/:recipeId', recipeIdRules, validate, asyncHandler(addFavorite));
router.delete('/:recipeId', recipeIdRules, validate, asyncHandler(removeFavorite));

module.exports = router;
