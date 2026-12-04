'use strict';

const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const toPublicRecipe = require('../utils/publicRecipe');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

const toDateOnly = (value) => value.toISOString().slice(0, 10);

const toPublicMealPlan = (plan) => ({
  id: plan.id,
  date: toDateOnly(plan.date),
  mealType: plan.mealType,
  recipe: toPublicRecipe(plan.recipe),
});

/** A meal plan row is only visible to the user that owns it. */
const findOwnedPlan = async (userId, id) => {
  const plan = await prisma.mealPlan.findUnique({
    where: { id },
    include: { recipe: { include: { ingredients: true } } },
  });
  if (!plan || plan.userId !== userId) {
    throw new ApiError(404, 'Meal plan entry not found');
  }
  return plan;
};

/** One entry per user, date and meal type. */
const assertSlotFree = async (userId, { date, mealType }, excludeId) => {
  const clash = await prisma.mealPlan.findFirst({
    where: {
      userId,
      date,
      mealType,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  if (clash) {
    throw new ApiError(409, 'That meal slot is already planned');
  }
};

const assertRecipeExists = async (recipeId) => {
  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId }, select: { id: true } });
  if (!recipe) {
    throw new ApiError(404, 'Recipe not found');
  }
};

/** Paginated weekly view: optionally bounded by `start` and `end` dates. */
const listMealPlans = async (req, res) => {
  const page = req.query.page ?? DEFAULT_PAGE;
  const limit = req.query.limit ?? DEFAULT_LIMIT;

  const where = { userId: req.user.id };
  if (req.query.start || req.query.end) {
    where.date = {};
    if (req.query.start) where.date.gte = req.query.start;
    if (req.query.end) where.date.lte = req.query.end;
  }

  const [total, plans] = await prisma.$transaction([
    prisma.mealPlan.count({ where }),
    prisma.mealPlan.findMany({
      where,
      include: { recipe: { include: { ingredients: true } } },
      orderBy: [{ date: 'asc' }, { mealType: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.status(200).json({
    data: plans.map(toPublicMealPlan),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

const createMealPlan = async (req, res) => {
  const { recipeId, date, mealType } = req.body;

  await assertRecipeExists(recipeId);
  await assertSlotFree(req.user.id, { date, mealType });

  const plan = await prisma.mealPlan.create({
    data: { userId: req.user.id, recipeId, date, mealType },
    include: { recipe: { include: { ingredients: true } } },
  });

  res.status(201).json({ mealPlan: toPublicMealPlan(plan) });
};

const updateMealPlan = async (req, res) => {
  const current = await findOwnedPlan(req.user.id, req.params.id);

  const data = {};
  if (req.body.recipeId !== undefined) data.recipeId = req.body.recipeId;
  if (req.body.date !== undefined) data.date = req.body.date;
  if (req.body.mealType !== undefined) data.mealType = req.body.mealType;

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'No updatable fields provided');
  }

  if (data.recipeId !== undefined) {
    await assertRecipeExists(data.recipeId);
  }

  await assertSlotFree(
    req.user.id,
    {
      date: data.date ?? current.date,
      mealType: data.mealType ?? current.mealType,
    },
    current.id
  );

  const plan = await prisma.mealPlan.update({
    where: { id: current.id },
    data,
    include: { recipe: { include: { ingredients: true } } },
  });

  res.status(200).json({ mealPlan: toPublicMealPlan(plan) });
};

const deleteMealPlan = async (req, res) => {
  const plan = await findOwnedPlan(req.user.id, req.params.id);
  await prisma.mealPlan.delete({ where: { id: plan.id } });

  res.status(204).send();
};

module.exports = {
  listMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
};
