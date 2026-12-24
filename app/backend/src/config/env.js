require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

let jwtSecret = process.env.JWT_SECRET;

// Fail fast in production if required secrets/config are missing or unsafe
if (isProduction) {
  if (
    !jwtSecret ||
    jwtSecret === 'super_secret_fallback_key_for_dev_only' ||
    jwtSecret === 'your_production_jwt_secret_here' ||
    jwtSecret.length < 32
  ) {
    throw new Error(
      'FATAL: A secure JWT_SECRET (at least 32 characters) environment variable is required in production.'
    );
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('FATAL: DATABASE_URL environment variable is required in production.');
  }
}

// Development fallback to keep local testing usable without manual configuration
if (!jwtSecret || jwtSecret === 'your_production_jwt_secret_here') {
  jwtSecret = 'super_secret_fallback_key_for_dev_only';
}

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

module.exports = {
  nodeEnv,
  isProduction,
  port: process.env.PORT || 3000,
  allowedOrigins,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d'
};
