import { execute, pool, query } from '../db';

type IndexRow = { indexName: string };

async function main(): Promise<void> {
  const indexes = await query<IndexRow[]>(
    `SELECT DISTINCT index_name AS indexName
     FROM information_schema.statistics
     WHERE table_schema = DATABASE() AND table_name = 'courses'
       AND index_name IN (?, ?)`,
    ['uq_courses_name_semester', 'uq_courses_category_name_semester'],
  );
  const names = new Set(indexes.map((index) => index.indexName));

  if (names.has('uq_courses_name_semester')) {
    await execute('ALTER TABLE courses DROP INDEX uq_courses_name_semester');
  }
  if (!names.has('uq_courses_category_name_semester')) {
    await execute(
      'ALTER TABLE courses ADD UNIQUE KEY uq_courses_category_name_semester (category_id, course_name, semester_code)',
    );
  }

  console.log('[db] kunci unik mata kuliah kini mencakup jurusan, nama, dan semester.');
  await pool.end();
}

main().catch(async (error) => {
  console.error('[db] migrasi identitas mata kuliah gagal:', error);
  await pool.end();
  process.exit(1);
});
