'use strict';

const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const toPublicRecipe = require('../utils/publicRecipe');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/**
 * Adds a recipe to the signed-in user's favorites.
 * `409` when it is already there, `404` when the recipe does not exist.
 */
const addFavorite = async (req, res) => {
  const recipeId = req.params.recipeId;

  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { id: true },
  });
  if (!recipe) {
    throw new ApiError(404, 'Recipe not found');
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_recipeId: { userId: req.user.id, recipeId } },
  });
  if (existing) {
    throw new ApiError(409, 'Recipe is already in your favorites');
  }

  const favorite = await prisma.favorite.create({
    data: { userId: req.user.id, recipeId },
  });

  res.status(201).json({
    favorite: {
      id: favorite.id,
      recipeId: favorite.recipeId,
      createdAt: favorite.createdAt,
    },
  });
};

/**
 * Removes a recipe from the signed-in user's favorites.
 * Another user's favorite is invisible here, so it answers `404` as well.
 */
const removeFavorite = async (req, res) => {
  const result = await prisma.favorite.deleteMany({
    where: { userId: req.user.id, recipeId: req.params.recipeId },
  });

  if (result.count === 0) {
    throw new ApiError(404, 'Recipe is not in your favorites');
  }

  res.status(204).send();
};

/** Paginated list of the user's favorite recipes, newest first. */
const listFavorites = async (req, res) => {
  const page = req.query.page ?? DEFAULT_PAGE;
  const limit = req.query.limit ?? DEFAULT_LIMIT;
  const where = { userId: req.user.id };

  const [total, favorites] = await prisma.$transaction([
    prisma.favorite.count({ where }),
    prisma.favorite.findMany({
      where,
      include: { recipe: { include: { ingredients: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.status(200).json({
    data: favorites.map((favorite) => ({
      ...toPublicRecipe(favorite.recipe),
      favoriteId: favorite.id,
      favoritedAt: favorite.createdAt,
    })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

module.exports = { addFavorite, removeFavorite, listFavorites };
