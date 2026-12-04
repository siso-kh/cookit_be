'use strict';

const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const recipeRoutes = require('./recipe.routes');
const favoriteRoutes = require('./favorite.routes');
const pantryRoutes = require('./pantry.routes');

const router = express.Router();

router.use(healthRoutes);
router.use('/auth', authRoutes);
router.use('/recipes', recipeRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/pantry', pantryRoutes);

module.exports = router;
