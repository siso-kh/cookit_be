'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const { registerRules, loginRules, updateMeRules } = require('../validators/auth.validators');
const { register, login, me, updateMe } = require('../controllers/auth.controller');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerRules, validate, asyncHandler(register));
router.post('/login', loginRules, validate, asyncHandler(login));

router.get('/me', requireAuth, asyncHandler(me));
router.put('/me', requireAuth, updateMeRules, validate, asyncHandler(updateMe));

module.exports = router;
