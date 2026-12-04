'use strict';

const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const { signToken } = require('../utils/jwt');
const toPublicUser = require('../utils/publicUser');

const BCRYPT_ROUNDS = 10;

// Compared against when the email is unknown, so that a wrong email and a wrong
// password take a similar amount of time (no account enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('cookit-dummy-password', BCRYPT_ROUNDS);

const normalizeEmail = (value) => String(value).trim().toLowerCase();

const register = async (req, res) => {
  const name = req.body.name.trim();
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });

  res.status(201).json({ user: toPublicUser(user) });
};

const login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  // Same answer for "unknown email" and "wrong password".
  if (!user || !passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.status(200).json({
    token: signToken(user.id),
    user: toPublicUser(user),
  });
};

const me = async (req, res) => {
  res.status(200).json({ user: toPublicUser(req.user) });
};

const updateMe = async (req, res) => {
  const data = {};

  if (req.body.name !== undefined) {
    data.name = req.body.name.trim();
  }
  if (req.body.email !== undefined) {
    data.email = normalizeEmail(req.body.email);
  }

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'No updatable fields provided');
  }

  const user = await prisma.user.update({ where: { id: req.user.id }, data });
  res.status(200).json({ user: toPublicUser(user) });
};

module.exports = { register, login, me, updateMe };
