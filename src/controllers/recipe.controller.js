'use strict';

const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const toPublicRecipe = require('../utils/publicRecipe');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

const buildWhere = ({ q, category, maxPrepTime }) => {
  const where = {};

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (category) {
    where.category = { equals: category, mode: 'insensitive' };
  }
  if (maxPrepTime !== undefined) {
    where.prepTime = { lte: maxPrepTime };
  }

  return where;
};

const normalizeIngredients = (ingredients = []) =>
  ingredients.map((ingredient) => ({
    name: ingredient.name.trim(),
    quantity: Number(ingredient.quantity),
    unit: ingredient.unit.trim(),
  }));

const listRecipes = async (req, res) => {
  const page = req.query.page ?? DEFAULT_PAGE;
  const limit = req.query.limit ?? DEFAULT_LIMIT;
  const where = buildWhere(req.query);

  const [total, recipes] = await prisma.$transaction([
    prisma.recipe.count({ where }),
    prisma.recipe.findMany({
      where,
      include: { ingredients: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.status(200).json({
    data: recipes.map(toPublicRecipe),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

const getRecipe = async (req, res) => {
  const recipe = await prisma.recipe.findUnique({
    where: { id: req.params.id },
    include: { ingredients: true },
  });

  if (!recipe) {
    throw new ApiError(404, 'Recipe not found');
  }

  res.status(200).json({ recipe: toPublicRecipe(recipe) });
};

const createRecipe = async (req, res) => {
  const ingredients = normalizeIngredients(req.body.ingredients);

  const recipe = await prisma.recipe.create({
    data: {
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      imageUrl: req.body.imageUrl.trim(),
      prepTime: req.body.prepTime,
      category: req.body.category.trim(),
      steps: req.body.steps.map((step) => step.trim()),
      ingredients: { create: ingredients },
    },
    include: { ingredients: true },
  });

  res.status(201).json({ recipe: toPublicRecipe(recipe) });
};

const updateRecipe = async (req, res) => {
  const data = {};

  if (req.body.title !== undefined) data.title = req.body.title.trim();
  if (req.body.description !== undefined) data.description = req.body.description.trim();
  if (req.body.imageUrl !== undefined) data.imageUrl = req.body.imageUrl.trim();
  if (req.body.prepTime !== undefined) data.prepTime = req.body.prepTime;
  if (req.body.category !== undefined) data.category = req.body.category.trim();
  if (req.body.steps !== undefined) data.steps = req.body.steps.map((step) => step.trim());

  const replacingIngredients = req.body.ingredients !== undefined;
  if (replacingIngredients) {
    data.ingredients = {
      deleteMany: {},
      create: normalizeIngredients(req.body.ingredients),
    };
  }

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'No updatable fields provided');
  }

  const existing = await prisma.recipe.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, 'Recipe not found');
  }

  const recipe = await prisma.recipe.update({
    where: { id: req.params.id },
    data,
    include: { ingredients: true },
  });

  res.status(200).json({ recipe: toPublicRecipe(recipe) });
};

const deleteRecipe = async (req, res) => {
  const existing = await prisma.recipe.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, 'Recipe not found');
  }

  await prisma.recipe.delete({ where: { id: req.params.id } });

  res.status(204).send();
};

module.exports = { listRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe };
