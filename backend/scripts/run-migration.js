require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../db');

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('Falta DATABASE_URL en backend/.env');
    process.exit(1);
  }

  const sqlPath = path.join(__dirname, '..', 'schema_migration_apellido_telefono.sql');
  let sql = fs.readFileSync(sqlPath, 'utf8');
  sql = sql.replace(/--[^\r\n]*/g, '');
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    await db.query(stmt);
    console.log(`OK (${i + 1}/${statements.length})`);
  }

  console.log('Migración completada.');
  await db.pool.end();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  db.pool.end().finally(() => process.exit(1));
});
