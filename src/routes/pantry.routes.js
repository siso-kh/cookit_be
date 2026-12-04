'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const {
  createPantryRules,
  updatePantryRules,
  pantryIdRules,
  listPantryRules,
} = require('../validators/pantry.validators');
const {
  listPantryItems,
  createPantryItem,
  updatePantryItem,
  deletePantryItem,
} = require('../controllers/pantry.controller');

const router = express.Router();

// A pantry belongs to the signed-in user only.
router.use(requireAuth);

router.get('/', listPantryRules, validate, asyncHandler(listPantryItems));
router.post('/', createPantryRules, validate, asyncHandler(createPantryItem));
router.put('/:id', pantryIdRules, updatePantryRules, validate, asyncHandler(updatePantryItem));
router.delete('/:id', pantryIdRules, validate, asyncHandler(deletePantryItem));

module.exports = router;
