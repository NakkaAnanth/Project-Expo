const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const getEnv = () => ({
  PORT: Number(process.env.PORT) || 5000,
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MAX_FILE_SIZE_MB: Number(process.env.MAX_FILE_SIZE_MB) || 10,
});

const validateEnv = () => {
  const current = getEnv();
  const missing = [];

  if (!current.MONGODB_URI.trim()) {
    missing.push('MONGODB_URI');
  }
  if (!current.JWT_SECRET.trim()) {
    missing.push('JWT_SECRET');
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Check server/.env against server/.env.example.`
    );
  }

  if (
    current.MONGODB_URI.includes('<username>') ||
    current.MONGODB_URI.includes('<password>') ||
    current.MONGODB_URI.includes('<cluster-url>')
  ) {
    throw new Error(
      'MONGODB_URI in server/.env still contains placeholder values. Replace it with your MongoDB Atlas connection string.'
    );
  }

  if (current.JWT_SECRET.startsWith('replace_with_') || current.JWT_SECRET.length < 16) {
    throw new Error('JWT_SECRET must be a custom secret at least 16 characters long.');
  }

  return current;
};

module.exports = {
  getEnv,
  validateEnv,
};
