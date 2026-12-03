'use strict';

require('dotenv').config();

const required = (key) => {
  const value = process.env[key];
  return value === undefined || value === '' ? undefined : value;
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  databaseUrl: required('DATABASE_URL'),
  directUrl: required('DIRECT_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cloudinary: {
    cloudName: required('CLOUDINARY_CLOUD_NAME'),
    apiKey: required('CLOUDINARY_API_KEY'),
    apiSecret: required('CLOUDINARY_API_SECRET'),
    folder: process.env.CLOUDINARY_FOLDER || 'cookit',
  },
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

const isProduction = env.nodeEnv === 'production';

// In production every secret must be present; in development we allow a
// missing JWT_SECRET so that Step 1 (health routes only) can boot.
const assertProductionConfig = () => {
  if (!isProduction) return;
  const missing = Object.entries({
    DATABASE_URL: env.databaseUrl,
    DIRECT_URL: env.directUrl,
    JWT_SECRET: env.jwtSecret,
    CLOUDINARY_CLOUD_NAME: env.cloudinary.cloudName,
    CLOUDINARY_API_KEY: env.cloudinary.apiKey,
    CLOUDINARY_API_SECRET: env.cloudinary.apiSecret,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};

module.exports = { env, isProduction, assertProductionConfig };
