'use strict';

const prisma = require('../config/prisma');
const asyncHandler = require('./asyncHandler');
const { ApiError } = require('./errorHandler');
const { verifyToken } = require('../utils/jwt');

/**
 * Requires a `Authorization: Bearer <token>` header. The token is verified and
 * the user is loaded from the database, so deleted users lose access at once.
 * Sets `req.user` for the handlers that follow.
 */
const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);

  if (!match) {
    throw new ApiError(401, 'Authentication required');
  }

  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  if (!payload || typeof payload.userId !== 'number') {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  req.user = user;
  next();
});

module.exports = requireAuth;
