'use strict';

const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const recipeRoutes = require('./recipe.routes');
const favoriteRoutes = require('./favorite.routes');
const pantryRoutes = require('./pantry.routes');
const mealPlanRoutes = require('./mealPlan.routes');
const shoppingRoutes = require('./shopping.routes');

const router = express.Router();

router.use(healthRoutes);
router.use('/auth', authRoutes);
router.use('/recipes', recipeRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/pantry', pantryRoutes);
router.use('/meal-plans', mealPlanRoutes);
router.use('/shopping', shoppingRoutes);

module.exports = router;
