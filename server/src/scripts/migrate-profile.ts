import { execute, pool, query } from '../db';

const PROFILE_COLUMNS = [
  ['faculty', 'VARCHAR(120) NULL'],
  ['academic_year', 'SMALLINT UNSIGNED NULL'],
  ['birth_place', 'VARCHAR(100) NULL'],
  ['birth_date', 'DATE NULL'],
  ['gender', "ENUM('male', 'female', 'other') NULL"],
  ['address', 'VARCHAR(255) NULL'],
] as const;

async function main(): Promise<void> {
  const rows = await query<{ COLUMN_NAME: string }[]>(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`,
  );
  const existing = new Set(rows.map((row) => row.COLUMN_NAME));

  for (const [name, definition] of PROFILE_COLUMNS) {
    if (existing.has(name)) continue;
    await execute(`ALTER TABLE users ADD COLUMN ${name} ${definition}`);
    console.log(`[migration] added users.${name}`);
  }

  console.log('[migration] profile fields are ready');
  await pool.end();
}

main().catch(async (error) => {
  console.error('[migration] profile migration failed:', error);
  await pool.end();
  process.exitCode = 1;
});
