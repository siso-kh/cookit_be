'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const { registerRules, loginRules, updateMeRules } = require('../validators/auth.validators');
const { register, login, me, updateMe } = require('../controllers/auth.controller');
const { uploadAvatar } = require('../controllers/avatar.controller');
const requireAuth = require('../middleware/auth');
const { avatarUpload } = require('../middleware/upload');
const { authRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authRateLimiter, registerRules, validate, asyncHandler(register));
router.post('/login', authRateLimiter, loginRules, validate, asyncHandler(login));

router.get('/me', requireAuth, asyncHandler(me));
router.put('/me', requireAuth, updateMeRules, validate, asyncHandler(updateMe));

router.put('/avatar', requireAuth, avatarUpload, asyncHandler(uploadAvatar));

module.exports = router;
