'use strict';

const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { getHealth, getDbHealth } = require('../controllers/health.controller');

const router = express.Router();

router.get('/health', getHealth);
router.get('/health/db', asyncHandler(getDbHealth));

module.exports = router;
