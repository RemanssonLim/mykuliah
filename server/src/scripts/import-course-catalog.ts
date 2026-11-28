import { execute, pool, query } from '../db';
import { ADDITIONAL_COURSES } from './course-catalog-additions';

const BASE_COURSE_ROWS: Array<{ major: string; semester: string; name: string }> = [
  { major: 'Civil Engineering', semester: '20261', name: 'Capstone Design' },
  { major: 'Civil Engineering', semester: '20261', name: 'Creation and Innovation' },
  { major: 'Civil Engineering', semester: '20261', name: 'Manajemen Real Estate' },
  { major: 'Civil Engineering', semester: '20261', name: 'Manajemen Lalu Lintas' },
  { major: 'Civil Engineering', semester: '20261', name: 'Manajemen Sumberdaya Air' },
  { major: 'Civil Engineering', semester: '20261', name: 'Artificial Intelligence dan Literasi Data' },
  { major: 'Civil Engineering', semester: '20261', name: 'Lab. Rekayasa Jalan Raya' },
  { major: 'Civil Engineering', semester: '20261', name: 'Etika Profesi Keinsinyuran' },
  { major: 'Civil Engineering', semester: '20261', name: 'Rekayasa Pondasi' },
  { major: 'Civil Engineering', semester: '20261', name: 'Struktur Baja' },
  { major: 'Civil Engineering', semester: '20261', name: 'Perancangan Struktur Perkerasan' },
  { major: 'Civil Engineering', semester: '20261', name: 'Manajemen Konstruksi' },
  { major: 'Civil Engineering', semester: '20261', name: 'Metodologi Penelitian' },
  { major: 'Civil Engineering', semester: '20261', name: 'Hidrologi Teknik' },
  { major: 'Civil Engineering', semester: '20261', name: 'Lab. Ilmu Ukur tanah' },
  { major: 'Civil Engineering', semester: '20261', name: 'Ilmu Ukur Tanah' },
  { major: 'Civil Engineering', semester: '20261', name: 'Gambar Konstruksi' },
  { major: 'Civil Engineering', semester: '20261', name: 'Analisis Struktur Dinamis' },
  { major: 'Civil Engineering', semester: '20261', name: 'Analisis Numerik' },
  { major: 'Civil Engineering', semester: '20261', name: 'Matematika' },

  { major: 'Architecture', semester: '20261', name: 'Bisnis Model Arsitektur' },
  { major: 'Architecture', semester: '20261', name: 'Studio Desain Arsitektur 4' },
  { major: 'Architecture', semester: '20261', name: 'Studio Desain Arsitektur 2' },
  { major: 'Architecture', semester: '20261', name: 'Sistem Mekanikal' },
  { major: 'Architecture', semester: '20261', name: 'Sistem Bangunan Terintegrasi' },
  { major: 'Architecture', semester: '20261', name: 'Sejarah Arsitektur' },
  { major: 'Architecture', semester: '20261', name: 'Metodologi Penelitian Arsitektur' },
  { major: 'Architecture', semester: '20261', name: 'Lingkungan Binaan Berkelanjutan' },
  { major: 'Architecture', semester: '20261', name: 'Lab. Arsitektur Digital' },
  { major: 'Architecture', semester: '20261', name: 'Lab Building Information Modeling (BIM)' },
  { major: 'Architecture', semester: '20261', name: 'Konstruksi Bangunan Tingkat Tinggi' },
  { major: 'Architecture', semester: '20261', name: 'Gambar Arsitektur' },
  { major: 'Architecture', semester: '20261', name: 'Etika Profesi dan Hukum Pranata Pembangunan' },
  { major: 'Architecture', semester: '20261', name: 'Building Information Modeling (BIM)' },
  { major: 'Architecture', semester: '20261', name: 'Arsitektur Nusantara' },
  { major: 'Architecture', semester: '20261', name: 'Arsitektur Ekspresi' },
  { major: 'Architecture', semester: '20261', name: 'Arsitektur Digital' },
  { major: 'Architecture', semester: '20261', name: 'Analisis Tapak' },
  { major: 'Architecture', semester: '20254', name: 'Budaya dan Arsitektur Melayu' },
  { major: 'Architecture', semester: '20254', name: 'Lab Building Rendering and 3D Modeling' },

  { major: 'Electrical Engineering', semester: '20254', name: 'Lab. Kecerdasan Buatan' },
  { major: 'Electrical Engineering', semester: '20254', name: 'Rekayasa Proses Bisnis' },
  { major: 'Electrical Engineering', semester: '20254', name: 'Matematika Sistem Informasi' },
];

const COURSE_ROWS = [...BASE_COURSE_ROWS, ...ADDITIONAL_COURSES];
const NON_PRODI_CATEGORIES = new Set([
  'General Education',
  'Miscellaneous',
  'Archive Course',
  'Certification',
]);

async function main(): Promise<void> {
  const categories = new Map<string, number>();
  for (const major of [...new Set(COURSE_ROWS.map((course) => course.major))]) {
    const rows = await query<Array<{ id: number; deletedAt: Date | null }>>(
      'SELECT id, deleted_at AS deletedAt FROM academic_categories WHERE name = ?',
      [major],
    );
    if (rows[0]) {
      if (rows[0].deletedAt) {
        await execute(
          'UPDATE academic_categories SET is_archive_or_non_prodi = ?, deleted_at = NULL WHERE id = ?',
          [NON_PRODI_CATEGORIES.has(major), rows[0].id],
        );
      }
      categories.set(major, rows[0].id);
    } else {
      const result = await execute(
        'INSERT INTO academic_categories (name, is_archive_or_non_prodi) VALUES (?, ?)',
        [major, NON_PRODI_CATEGORIES.has(major)],
      );
      categories.set(major, Number(result.insertId));
    }
  }

  let inserted = 0;
  let restored = 0;
  let alreadyPresent = 0;

  for (const course of COURSE_ROWS) {
    const categoryId = categories.get(course.major);
    if (!categoryId) throw new Error(`Kategori mata kuliah "${course.major}" tidak tersedia.`);

    const isLab = /^lab(?:\.|\s)/i.test(course.name);
    const existing = await query<Array<{ id: number; deletedAt: Date | null; isLab: number | boolean }>>(
      'SELECT id, deleted_at AS deletedAt, is_lab AS isLab FROM courses WHERE category_id = ? AND course_name = ? AND semester_code = ?',
      [categoryId, course.name, course.semester],
    );

    if (existing[0]) {
      if (existing[0].deletedAt) {
        await execute(
          'UPDATE courses SET is_lab = ?, deleted_at = NULL WHERE id = ?',
          [isLab, existing[0].id],
        );
        restored += 1;
      } else {
        if (isLab && !existing[0].isLab) {
          await execute('UPDATE courses SET is_lab = TRUE WHERE id = ?', [existing[0].id]);
        }
        alreadyPresent += 1;
      }
      continue;
    }

    await execute(
      `INSERT INTO courses (category_id, course_name, semester_code, credits, is_lab, needs_validation)
       VALUES (?, ?, ?, 3, ?, TRUE)`,
      [categoryId, course.name, course.semester, isLab],
    );
    inserted += 1;
  }

  console.log(`[catalog] ${inserted} baru, ${restored} dipulihkan, ${alreadyPresent} sudah ada (${COURSE_ROWS.length} total).`);
  console.log('[catalog] SKS/pengampu belum tersedia di sumber; memakai default 3 SKS, pengampu kosong, dan perlu validasi.');
  console.log('[catalog] Semester yang tidak tercantum disimpan sebagai "Belum diisi" dan perlu validasi.');
  await pool.end();
}

main().catch(async (error) => {
  console.error('[catalog] gagal:', error);
  await pool.end();
  process.exit(1);
});
