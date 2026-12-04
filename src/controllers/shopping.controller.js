'use strict';

const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

const toPublicShoppingItem = (item) => ({
  id: item.id,
  name: item.name,
  quantity: item.quantity,
  unit: item.unit,
  checked: item.checked,
});

const normalizeUnit = (value) => {
  if (value === undefined) return undefined;
  return value === null ? null : value.trim();
};

/** A shopping row is only visible to the user that owns it. */
const findOwnedItem = async (userId, id) => {
  const item = await prisma.shoppingItem.findUnique({ where: { id } });
  if (!item || item.userId !== userId) {
    throw new ApiError(404, 'Shopping item not found');
  }
  return item;
};

/**
 * Lists the user's shopping items: unchecked first, then newest first.
 * `checked=true|false` narrows the list to one side of the checklist.
 */
const listShoppingItems = async (req, res) => {
  const page = req.query.page ?? DEFAULT_PAGE;
  const limit = req.query.limit ?? DEFAULT_LIMIT;

  const where = { userId: req.user.id };
  if (req.query.q) {
    where.name = { contains: req.query.q, mode: 'insensitive' };
  }
  if (req.query.checked !== undefined) {
    where.checked = req.query.checked;
  }

  const [total, items] = await prisma.$transaction([
    prisma.shoppingItem.count({ where }),
    prisma.shoppingItem.findMany({
      where,
      orderBy: [{ checked: 'asc' }, { id: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.status(200).json({
    data: items.map(toPublicShoppingItem),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

const createShoppingItem = async (req, res) => {
  const item = await prisma.shoppingItem.create({
    data: {
      userId: req.user.id,
      name: req.body.name.trim(),
      quantity: req.body.quantity,
      unit: req.body.unit == null ? null : req.body.unit.trim(),
      checked: req.body.checked ?? false,
    },
  });

  res.status(201).json({ item: toPublicShoppingItem(item) });
};

const updateShoppingItem = async (req, res) => {
  const data = {};

  if (req.body.name !== undefined) data.name = req.body.name.trim();
  if (req.body.quantity !== undefined) data.quantity = req.body.quantity;
  if (req.body.unit !== undefined) data.unit = normalizeUnit(req.body.unit);
  if (req.body.checked !== undefined) data.checked = req.body.checked;

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'No updatable fields provided');
  }

  await findOwnedItem(req.user.id, req.params.id);

  const item = await prisma.shoppingItem.update({ where: { id: req.params.id }, data });

  res.status(200).json({ item: toPublicShoppingItem(item) });
};

const deleteShoppingItem = async (req, res) => {
  await findOwnedItem(req.user.id, req.params.id);
  await prisma.shoppingItem.delete({ where: { id: req.params.id } });

  res.status(204).send();
};

module.exports = {
  listShoppingItems,
  createShoppingItem,
  updateShoppingItem,
  deleteShoppingItem,
};
