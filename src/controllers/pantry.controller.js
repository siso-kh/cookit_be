'use strict';

const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/**
 * Whitelists a pantry row so every endpoint returns the same object.
 */
const toPublicPantryItem = (item) => ({
  id: item.id,
  name: item.name,
  quantity: item.quantity,
  unit: item.unit,
});

/**
 * Finds a pantry row that belongs to the signed-in user. Another user's row is
 * indistinguishable from a missing one, so the answer is always `404`.
 */
const findOwnedItem = async (userId, id) => {
  const item = await prisma.pantryItem.findUnique({ where: { id } });
  if (!item || item.userId !== userId) {
    throw new ApiError(404, 'Pantry item not found');
  }
  return item;
};

const listPantryItems = async (req, res) => {
  const page = req.query.page ?? DEFAULT_PAGE;
  const limit = req.query.limit ?? DEFAULT_LIMIT;

  const where = { userId: req.user.id };
  if (req.query.q) {
    where.name = { contains: req.query.q, mode: 'insensitive' };
  }

  const [total, items] = await prisma.$transaction([
    prisma.pantryItem.count({ where }),
    prisma.pantryItem.findMany({
      where,
      orderBy: { id: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.status(200).json({
    data: items.map(toPublicPantryItem),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

const createPantryItem = async (req, res) => {
  const item = await prisma.pantryItem.create({
    data: {
      userId: req.user.id,
      name: req.body.name.trim(),
      quantity: req.body.quantity,
      unit: req.body.unit.trim(),
    },
  });

  res.status(201).json({ item: toPublicPantryItem(item) });
};

const updatePantryItem = async (req, res) => {
  const data = {};

  if (req.body.name !== undefined) data.name = req.body.name.trim();
  if (req.body.quantity !== undefined) data.quantity = req.body.quantity;
  if (req.body.unit !== undefined) data.unit = req.body.unit.trim();

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'No updatable fields provided');
  }

  await findOwnedItem(req.user.id, req.params.id);

  const item = await prisma.pantryItem.update({ where: { id: req.params.id }, data });

  res.status(200).json({ item: toPublicPantryItem(item) });
};

const deletePantryItem = async (req, res) => {
  await findOwnedItem(req.user.id, req.params.id);
  await prisma.pantryItem.delete({ where: { id: req.params.id } });

  res.status(204).send();
};

module.exports = {
  listPantryItems,
  createPantryItem,
  updatePantryItem,
  deletePantryItem,
};
