'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const {
  createShoppingRules,
  updateShoppingRules,
  shoppingIdRules,
  listShoppingRules,
} = require('../validators/shopping.validators');
const {
  listShoppingItems,
  createShoppingItem,
  updateShoppingItem,
  deleteShoppingItem,
} = require('../controllers/shopping.controller');

const router = express.Router();

// A shopping list belongs to the signed-in user only.
router.use(requireAuth);

router.get('/', listShoppingRules, validate, asyncHandler(listShoppingItems));
router.post('/', createShoppingRules, validate, asyncHandler(createShoppingItem));
router.put('/:id', shoppingIdRules, updateShoppingRules, validate, asyncHandler(updateShoppingItem));
router.delete('/:id', shoppingIdRules, validate, asyncHandler(deleteShoppingItem));

module.exports = router;
