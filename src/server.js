'use strict';

const app = require('./app');
const { env, assertProductionConfig } = require('./config/env');

assertProductionConfig();

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`CookIT API listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

const shutdown = (signal) => {
  console.log(`\n${signal} received, shutting down...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};

['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => shutdown(signal));
});

module.exports = server;
