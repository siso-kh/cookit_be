'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const getSecret = () => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return env.jwtSecret;
};

/**
 * Signs an access token. The payload only carries the user id; everything else
 * is loaded from the database on each request so revoked users stop working.
 */
const signToken = (userId) =>
  jwt.sign({ userId }, getSecret(), { expiresIn: env.jwtExpiresIn });

/**
 * Verifies a token and returns its payload. Throws jsonwebtoken errors
 * (TokenExpiredError / JsonWebTokenError) which the auth middleware maps to 401.
 */
const verifyToken = (token) => jwt.verify(token, getSecret());

module.exports = { signToken, verifyToken };
