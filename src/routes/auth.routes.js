'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const { registerRules, loginRules } = require('../validators/auth.validators');
const { register, login } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', registerRules, validate, asyncHandler(register));
router.post('/login', loginRules, validate, asyncHandler(login));

module.exports = router;
