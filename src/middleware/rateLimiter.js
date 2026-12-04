'use strict';

const rateLimit = require('express-rate-limit');

const RATE_LIMIT_MESSAGE = 'Too many requests, please try again later';

/**
 * Shared handler so every 429 answers with the API's normal error envelope.
 */
const handler = (req, res) => {
  res.status(429).json({ message: RATE_LIMIT_MESSAGE });
};

/**
 * Broad per-IP limit protecting the whole API from brute force / flooding.
 * High enough to leave the Postman suite (131 requests) comfortable headroom.
 */
const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: true,
  handler,
});

/**
 * Stricter per-IP limit on the authentication endpoints, which are the only
 * ones that accept credentials and are therefore the brute-force target.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: true,
  handler,
  // Key by IP + route so a flood on /login does not lock out /register etc.
  keyGenerator: (req) => `${req.ip}:${req.path}`,
});

module.exports = { globalRateLimiter, authRateLimiter };