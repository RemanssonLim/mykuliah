import { execute, pool, query } from '../db';
import { demoPassword, hashPassword } from '../utils/password';

/** Master data, profil awal, dan konten akademik sintetis. Aman dijalankan berulang. */

const ROLES = ['mahasiswa', 'dosen', 'admin'] as const;

const PERMISSIONS: [string, string][] = [
  ['course.view', 'Melihat daftar mata kuliah'],
  ['course.create', 'Membuat mata kuliah'],
  ['course.update', 'Mengubah mata kuliah'],
  ['course.delete', 'Menghapus mata kuliah'],
  ['task.view', 'Melihat tugas dan PR'],
  ['task.create', 'Membuat dan membroadcast tugas'],
  ['task.update', 'Mengubah tugas'],
  ['task.delete', 'Menghapus tugas'],
  ['task.submit', 'Mengumpulkan tugas'],
  ['task.grade', 'Menilai dan meminta revisi'],
  ['schedule.view', 'Melihat jadwal kuliah'],
  ['schedule.create', 'Membuat jadwal kuliah'],
  ['schedule.update', 'Mengubah jadwal kuliah'],
  ['schedule.delete', 'Menghapus jadwal kuliah'],
  ['submission.view_own', 'Melihat pengumpulan sendiri'],
  ['submission.view_all', 'Melihat semua pengumpulan'],
  ['announcement.view', 'Melihat pengumuman'],
  ['announcement.create', 'Mengirim pengumuman'],
  ['announcement.delete', 'Menghapus pengumuman'],
  ['user.view', 'Melihat user'],
  ['user.create', 'Membuat user'],
  ['user.update', 'Mengubah user'],
  ['user.delete', 'Menghapus user'],
  ['role.manage', 'Mengelola role dan permission'],
  ['category.manage', 'Mengelola kategori'],
  ['log.view', 'Melihat log aktivitas'],
  ['profile.view', 'Melihat profil'],
  ['profile.update_contact', 'Mengubah kontak profil'],
];

const ALL_CODES = PERMISSIONS.map(([code]) => code);
const MAHASISWA_CODES = [
  'course.view', 'task.view', 'task.submit', 'schedule.view',
  'submission.view_own', 'announcement.view', 'profile.view', 'profile.update_contact',
];
const DOSEN_CODES = [
  'course.view', 'course.create', 'course.update',
  'task.view', 'task.create', 'task.update', 'task.delete', 'task.grade',
  'schedule.view', 'schedule.create', 'schedule.update', 'schedule.delete',
  'submission.view_all', 'announcement.view', 'announcement.create',
  'profile.view', 'profile.update_contact',
];
const ROLE_CODES: Record<string, string[]> = {
  mahasiswa: MAHASISWA_CODES,
  dosen: DOSEN_CODES,
  admin: ALL_CODES,
};

// 22 kategori dari daftar pengguna.
const CATEGORIES: [string, boolean][] = [
  ['Civil Engineering', false],
  ['Architecture', false],
  ['Electrical Engineering', false],
  ['System Design and Development', false],
  ['Multimedia', false],
  ['Computer Science', false],
  ['Information Technology', false],
  ['Management', false],
  ['Accounting', false],
  ['Tourism', false],
  ['Magister of Management', false],
  ['Science of Law', false],
  ['General Education', true],
  ['English Education', false],
  ['Magister of Law', false],
  ['Biology', false],
  ['Nutrition', false],
  ['Medical', false],
  ['Preclinical and Clinical', false],
  ['Miscellaneous', true],
  ['Archive Course', true],
  ['Certification', true],
];

// Data mahasiswa dari pengguna — disalin persis. Null tetap null.
const STUDENTS = [
  { nim: '2532001', name: 'Remansson Lim', major: 'Information Technology', className: '3TIMA', email: '2532001.dummy@kuliahku.local', phone: '0812-0000-2501', needsValidation: false },
  { nim: '2532002', name: 'Erik Revandi', major: 'Information Technology', className: '3TIMA', email: '2532002.dummy@kuliahku.local', phone: '0812-0000-2502', needsValidation: false },
  { nim: '2532003', name: 'Jeremy', major: 'Information Technology', className: '3TIMA', email: '2532003.dummy@kuliahku.local', phone: '0812-0000-2503', needsValidation: false },
  { nim: '2532004', name: 'Doni', major: 'Information Technology', className: '3TIMA', email: '2532004.dummy@kuliahku.local', phone: '0812-0000-2504', needsValidation: false },
  { nim: '2532005', name: 'Johan Saputra', major: 'Information Technology', className: '3TIMA', email: '2532005.dummy@kuliahku.local', phone: '0812-0000-2505', needsValidation: false },
  { nim: '2532006', name: 'Mikael', major: 'Information Technology', className: '3TIMA', email: '2532006.dummy@kuliahku.local', phone: '0812-0000-2506', needsValidation: false },
  { nim: '2532007', name: 'Kevin Saputra', major: 'Information Technology', className: '3TIMA', email: '2532007.dummy@kuliahku.local', phone: '0812-0000-2507', needsValidation: false },
  { nim: '2532008', name: 'Siti Rahma', major: 'Information Technology', className: '3TIMA', email: '2532008.dummy@kuliahku.local', phone: '0812-0000-2508', needsValidation: false },
];

async function getId(sql: string, params: unknown[]): Promise<number | null> {
  const rows = await query<{ id: number }[]>(sql, params);
  return rows[0]?.id ?? null;
}

async function main(): Promise<void> {
  await execute("UPDATE courses SET course_name = TRIM(REPLACE(course_name, '[DEMO]', '')) WHERE course_name LIKE '[DEMO]%'");
  await execute("UPDATE tasks SET title = TRIM(REPLACE(title, '[DEMO]', '')) WHERE title LIKE '[DEMO]%'");
  await execute("UPDATE task_submissions SET feedback = TRIM(REPLACE(feedback, '[DEMO]', '')), submission_url = REPLACE(submission_url, 'demo-kuliahku', 'aulia-rahma') WHERE feedback LIKE '%[DEMO]%' OR submission_url LIKE '%demo-kuliahku%'");
  await execute("UPDATE announcements_and_logs SET title = TRIM(REPLACE(title, '[DEMO]', '')), message = TRIM(REPLACE(message, '[DEMO]', '')) WHERE title LIKE '[DEMO]%' OR message LIKE '%[DEMO]%'");

  const passwordHash = hashPassword(demoPassword());

  for (const role of ROLES) {
    await execute(
      'INSERT INTO roles (name, description) VALUES (?, ?) ON DUPLICATE KEY UPDATE description = VALUES(description)',
      [role, `Peran ${role} dalam aplikasi Kuliahku`],
    );
  }
  for (const [code, description] of PERMISSIONS) {
    await execute(
      'INSERT INTO permissions (code, description) VALUES (?, ?) ON DUPLICATE KEY UPDATE description = VALUES(description)',
      [code, description],
    );
  }
  for (const [role, codes] of Object.entries(ROLE_CODES)) {
    const roleId = await getId('SELECT id FROM roles WHERE name = ?', [role]);
    if (!roleId) continue;
    await execute('DELETE FROM role_permissions WHERE role_id = ?', [roleId]);
    for (const code of codes) {
      await execute(
        'INSERT INTO role_permissions (role_id, permission_id) SELECT ?, id FROM permissions WHERE code = ?',
        [roleId, code],
      );
    }
  }
  console.log(`[seed] ${ROLES.length} role, ${PERMISSIONS.length} permission`);

  for (const [name, archive] of CATEGORIES) {
    await execute(
      'INSERT INTO academic_categories (name, is_archive_or_non_prodi) VALUES (?, ?) ON DUPLICATE KEY UPDATE is_archive_or_non_prodi = VALUES(is_archive_or_non_prodi)',
      [name, archive],
    );
  }
  console.log(`[seed] ${CATEGORIES.length} kategori`);

  const roleIds: Record<string, number> = {};
  for (const role of ROLES) {
    const id = await getId('SELECT id FROM roles WHERE name = ?', [role]);
    if (id) roleIds[role] = id;
  }

  async function ensureUser(input: {
    role: string; nim: string | null; name: string; major: string | null; className: string | null;
    semester: string | null; needsValidation: boolean; email: string; legacyEmail?: string; phone: string | null;
    faculty: string | null; academicYear: number | null; birthPlace: string | null;
    birthDate: string | null; gender: 'male' | 'female' | 'other' | null; address: string | null;
  }): Promise<number> {
    const existing = await getId(
      'SELECT id FROM users WHERE email = ? OR email = ? ORDER BY (email = ?) DESC LIMIT 1',
      [input.email, input.legacyEmail ?? input.email, input.email],
    );
    if (existing) {
      // Segarkan profil terkelola tanpa mengubah password.
      await execute(
        `UPDATE users SET role_id = ?, nim_or_nidn = ?, full_name = ?, major = ?, class_name = ?,
                          semester_code = ?, faculty = ?, academic_year = ?, birth_place = ?,
                          birth_date = ?, gender = ?, address = ?, needs_validation = ?, email = ?, phone = ?, status = 'active'
         WHERE id = ?`,
        [roleIds[input.role], input.nim, input.name, input.major, input.className, input.semester,
         input.faculty, input.academicYear, input.birthPlace, input.birthDate, input.gender,
         input.address, input.needsValidation, input.email, input.phone, existing],
      );
      return existing;
    }
    const result = await execute(
      `INSERT INTO users (role_id, nim_or_nidn, full_name, major, class_name, semester_code,
                          faculty, academic_year, birth_place, birth_date, gender, address,
                          needs_validation, email, phone, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [roleIds[input.role], input.nim, input.name, input.major, input.className, input.semester,
       input.faculty, input.academicYear, input.birthPlace, input.birthDate, input.gender,
       input.address, input.needsValidation, input.email, input.phone, passwordHash],
    );
    return Number(result.insertId);
  }

  for (const student of STUDENTS) {
    await ensureUser({
      role: 'mahasiswa', nim: student.nim, name: student.name, major: student.major,
      className: student.className, semester: '20261', needsValidation: student.needsValidation,
      email: student.email, phone: student.phone, faculty: 'Fakultas Ilmu Komputer',
      academicYear: 2025, birthPlace: null, birthDate: null, gender: null, address: null,
    });
  }

  const adminId = await ensureUser({
    role: 'admin', nim: 'ADM-001', name: 'Administrator Akademik', major: 'Information Technology',
    className: 'Administrasi Akademik', semester: '20261', needsValidation: false,
    email: 'admin@kuliahku.local', legacyEmail: 'admin@demo.kuliahku.local', phone: '0812-0000-0001',
    faculty: 'Fakultas Ilmu Komputer', academicYear: 2020, birthPlace: 'Batam',
    birthDate: '1990-01-15', gender: 'male', address: 'Batam, Kepulauan Riau',
  });
  const dosenId = await ensureUser({
    role: 'dosen', nim: '0012345678', name: 'Budi Santoso', major: 'Information Technology',
    className: '3TIMA', semester: '20261', needsValidation: false, email: 'dosen@kuliahku.local',
    legacyEmail: 'dosen@demo.kuliahku.local',
    phone: '0812-3456-7890', faculty: 'Fakultas Ilmu Komputer', academicYear: 2016,
    birthPlace: 'Batam', birthDate: '1985-08-03', gender: 'male', address: 'Batam, Kepulauan Riau',
  });
  const sampleStudentId = await ensureUser({
    role: 'mahasiswa', nim: '2026001', name: 'Aulia Rahma', major: 'Information Technology',
    className: '3TIMA', semester: '20261', needsValidation: false, email: 'mahasiswa@kuliahku.local',
    legacyEmail: 'demo.mhs@kuliahku.local',
    phone: '0812-3456-7801', faculty: 'Fakultas Ilmu Komputer', academicYear: 2025,
    birthPlace: 'Batam', birthDate: '2004-07-12', gender: 'female', address: 'Batam, Kepulauan Riau',
  });
  console.log(`[seed] ${STUDENTS.length + 1} mahasiswa dan 1 dosen`);

  const itCategoryId = await getId('SELECT id FROM academic_categories WHERE name = ?', ['Information Technology']);
  if (!itCategoryId) throw new Error('Kategori Information Technology tidak ditemukan.');

  const COURSES = [
    { name: 'Pemrograman Web', category: 'Information Technology', semester: '20261', credits: 3, isLab: false, needsValidation: false, lecturer: dosenId },
    { name: 'Lab. Pemrograman Web', category: 'Information Technology', semester: '20261', credits: 1, isLab: true, needsValidation: false, lecturer: dosenId },
    { name: 'Basis Data', category: 'Information Technology', semester: '20252', credits: 3, isLab: false, needsValidation: false, lecturer: dosenId },
    { name: 'Lab. Basis Data', category: 'Information Technology', semester: '20252', credits: 1, isLab: true, needsValidation: false, lecturer: dosenId },
    // Contoh lintas jurusan agar filter "Semua jurusan" terlihat berbeda dari "Jurusan saya".
    { name: 'Manajemen Keuangan', category: 'Management', semester: '20261', credits: 3, isLab: false, needsValidation: false, lecturer: null },
    { name: 'Akuntansi Dasar', category: 'Accounting', semester: '20261', credits: 3, isLab: false, needsValidation: false, lecturer: null },
    { name: 'Hukum Perdata', category: 'Science of Law', semester: '20252', credits: 3, isLab: false, needsValidation: false, lecturer: null },
  ];
  const courseIds: Record<string, number> = {};
  for (const course of COURSES) {
    const categoryId = await getId('SELECT id FROM academic_categories WHERE name = ?', [course.category]);
    if (!categoryId) continue;
    let id = await getId(
      'SELECT id FROM courses WHERE category_id = ? AND course_name = ? AND semester_code = ?',
      [categoryId, course.name, course.semester],
    );
    if (!id) {
      const result = await execute(
        `INSERT INTO courses (category_id, lecturer_id, course_name, semester_code, credits, is_lab, needs_validation)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [categoryId, course.lecturer, course.name, course.semester, course.credits, course.isLab, course.needsValidation],
      );
      id = Number(result.insertId);
    } else {
      await execute(
        'UPDATE courses SET category_id = ?, lecturer_id = ?, credits = ?, is_lab = ?, needs_validation = ? WHERE id = ?',
        [categoryId, course.lecturer, course.credits, course.isLab, course.needsValidation, id],
      );
    }
    courseIds[course.name] = id;
  }

  const SCHEDULES = [
    { course: 'Lab. Pemrograman Web', moduleNo: 1, title: 'HTML & CSS Dasar', day: 'Rabu', start: '08:00:00', end: '09:40:00', room: 'Lab. R-204' },
    { course: 'Lab. Pemrograman Web', moduleNo: 2, title: 'JavaScript Dasar', day: 'Jumat', start: '13:00:00', end: '14:40:00', room: 'Lab. R-204' },
    { course: 'Pemrograman Web', moduleNo: 1, title: 'Pengantar dan Struktur HTML', day: 'Senin', start: '10:00:00', end: '11:40:00', room: 'R. 301' },
    { course: 'Pemrograman Web', moduleNo: 2, title: 'Styling Halaman dengan CSS', day: 'Rabu', start: '10:00:00', end: '11:40:00', room: 'R. 301' },
    { course: 'Basis Data', moduleNo: 1, title: 'Model Data Relasional', day: 'Kamis', start: '13:00:00', end: '14:40:00', room: 'R. 203' },
  ];
  const scheduleIds: number[] = [];
  for (const schedule of SCHEDULES) {
    const courseId = courseIds[schedule.course];
    let id = await getId('SELECT id FROM lab_schedules WHERE course_id = ? AND module_no = ?', [courseId, schedule.moduleNo]);
    if (!id) {
      const result = await execute(
        `INSERT INTO lab_schedules (course_id, created_by, module_no, module_title, day_of_week, start_time, end_time, room, target_class)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, '3TIMA')`,
        [courseId, dosenId, schedule.moduleNo, schedule.title, schedule.day, schedule.start, schedule.end, schedule.room],
      );
      id = Number(result.insertId);
    }
    scheduleIds.push(id);
  }

  const DAY = 24 * 60 * 60 * 1000;
  const TASKS = [
    { title: 'PR: Halaman Profil', description: 'Buat halaman profil sederhana menggunakan HTML dan CSS. Kumpulkan tautan GitHub atau berkas .zip.', category: 'homework', course: 'Pemrograman Web', days: 3, schedule: null as number | null },
    { title: 'Tugas Harian: Latihan Flexbox', description: 'Kerjakan 5 latihan Flexbox pada worksheet yang dibagikan di kelas.', category: 'daily_task', course: 'Pemrograman Web', days: 1, schedule: null },
    { title: 'Jobsheet 1: HTML & CSS', description: 'Ikuti modul 1 praktikum dan kumpulkan hasil jobsheet sesuai instruksi laboratorium.', category: 'jobsheet', course: 'Lab. Pemrograman Web', days: 5, schedule: scheduleIds[0] ?? null },
    { title: 'Tugas Besar: Sistem Informasi', description: 'Rancang skema database dan dokumentasi sistem informasi sederhana.', category: 'project', course: 'Basis Data', days: 10, schedule: null },
  ];
  const taskIds: number[] = [];
  for (const task of TASKS) {
    let id = await getId('SELECT id FROM tasks WHERE title = ?', [task.title]);
    if (!id) {
      const deadline = new Date(Date.now() + task.days * DAY);
      const result = await execute(
        `INSERT INTO tasks (course_id, lab_schedule_id, created_by, title, description, category, target_class, deadline)
         VALUES (?, ?, ?, ?, ?, ?, '3TIMA', ?)`,
        [courseIds[task.course], task.schedule, dosenId, task.title, task.description, task.category, deadline],
      );
      id = Number(result.insertId);
    }
    taskIds.push(id);
  }

  const SUBMISSIONS = [
    { task: 0, status: 'submitted', url: 'https://github.com/aulia-rahma/halaman-profil', score: null, feedback: null },
    { task: 1, status: 'completed', url: 'https://github.com/aulia-rahma/flexbox', score: 88, feedback: 'Susunan Flexbox sudah rapi. Perhatikan jarak antar item.' },
    { task: 2, status: 'in_progress', url: null, score: null, feedback: null },
  ];
  for (const submission of SUBMISSIONS) {
    const taskId = taskIds[submission.task];
    const existing = await getId('SELECT id FROM task_submissions WHERE task_id = ? AND student_id = ?', [taskId, sampleStudentId]);
    if (existing) continue;
    await execute(
      `INSERT INTO task_submissions (task_id, student_id, status, submission_url, submitted_at, score, feedback, graded_by, graded_at)
       VALUES (?, ?, ?, ?, ${submission.status === 'in_progress' ? 'NULL' : 'NOW()'}, ?, ?, ?, ${submission.score !== null ? 'NOW()' : 'NULL'})`,
      [taskId, sampleStudentId, submission.status, submission.url, submission.score, submission.feedback, submission.score !== null ? dosenId : null],
    );
  }

  const ANNOUNCEMENTS = [
    { title: 'Selamat datang di Kuliahku', message: 'Gunakan menu Tugas untuk melihat PR dan jobsheet. Periksa detail tugas untuk informasi tenggat dan pengumpulan.', courseId: null, targetClass: null, author: adminId },
    { title: 'Jobsheet minggu ini', message: 'Jobsheet 1: HTML & CSS dibuka untuk kelas 3TIMA. Deadline mengikuti tanggal pada detail tugas.', courseId: courseIds['Lab. Pemrograman Web'], targetClass: '3TIMA', author: dosenId },
  ];
  for (const item of ANNOUNCEMENTS) {
    const existing = await getId('SELECT id FROM announcements_and_logs WHERE title = ?', [item.title]);
    if (existing) continue;
    await execute(
      `INSERT INTO announcements_and_logs (record_type, user_id, course_id, target_class, title, message)
       VALUES ('announcement', ?, ?, ?, ?, ?)`,
      [item.author, item.courseId, item.targetClass, item.title, item.message],
    );
  }

  console.log(`[seed] ${COURSES.length} mata kuliah, ${SCHEDULES.length} jadwal, ${TASKS.length} tugas`);
  console.log(`[seed] selesai. Password semua akun: ${demoPassword()}`);
  await pool.end();
}

main().catch(async (error) => {
  console.error('[seed] gagal:', error);
  await pool.end();
  process.exit(1);
});
