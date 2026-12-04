'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { env, isProduction } = require('./config/env');
const apiRoutes = require('./routes');
const notFound = require('./middleware/notFound');
const { globalRateLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

const allowedOrigins =
  env.corsOrigin === '*'
    ? '*'
    : env.corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

if (!isProduction) {
  app.use(morgan('dev'));
}

app.use('/api', globalRateLimiter, apiRoutes);

// Root hint (not part of the public contract, handy for smoke checks)
app.get('/', (req, res) => {
  res.json({ name: 'CookIT API', docs: '/api/health' });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
