require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../db');

const schemaPath = path.join(__dirname, '..', 'schema.sql');

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('Falta DATABASE_URL en .env');
    process.exit(1);
  }
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await db.query(sql);
  console.log('Tabla usuarios lista (CREATE IF NOT EXISTS).');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
