'use strict';

const getHealth = (req, res) => {
  res.status(200).json({ status: 'ok' });
};

const getDbHealth = async (req, res) => {
  const prisma = require('../config/prisma');
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ db: 'connected' });
  } catch (error) {
    res.status(503).json({ db: 'disconnected' });
  }
};

module.exports = { getHealth, getDbHealth };
