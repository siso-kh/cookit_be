'use strict';

const { PrismaClient } = require('@prisma/client');

// Single Prisma instance (avoids exhausting Neon connections in dev reloads).
const prisma = global.__cookitPrisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.__cookitPrisma = prisma;
}

module.exports = prisma;
