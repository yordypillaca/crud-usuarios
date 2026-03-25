const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error(
    '[db] Falta DATABASE_URL. Crea backend/.env con la URL de PostgreSQL (ver .env.example).'
  );
}

function sslConfigForUrl(connectionString) {
  if (!connectionString) return false;
  const local =
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1');
  if (local) return false;
  return { rejectUnauthorized: false };
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: sslConfigForUrl(process.env.DATABASE_URL || '')
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
