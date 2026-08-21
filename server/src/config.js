require('dotenv').config();

module.exports = {
  PORT: Number(process.env.PORT || 5000),
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/secure_login_app?schema=public',
  SESSION_SECRET: process.env.SESSION_SECRET || 'replace_with_a_long_random_secret_value',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  NODE_ENV: process.env.NODE_ENV || 'development',
};
