import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pool } from '../db';

const file = resolve(process.cwd(), 'database/01-schema.sql');
const sql = await readFile(file, 'utf8');
const statements = sql
  .split(';')
  .map((statement) => statement.trim())
  .filter((statement) => statement.length > 0 && !/^--[^\n]*$/u.test(statement));

for (const statement of statements) {
  await pool.query(statement);
}
console.log(`[db] skema diterapkan (${statements.length} statement)`);
await pool.end();
