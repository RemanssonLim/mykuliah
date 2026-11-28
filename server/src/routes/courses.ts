import { Router } from 'express';
import { execute, query } from '../db';
import { courseSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { asyncHandler, created, ok } from '../utils/response';
import { conflict, notFound } from '../utils/errors';
import { logActivity } from '../utils/audit';

export const coursesRouter = Router();
coursesRouter.use(authenticate);

/** Nama berawalan "Lab" otomatis ditandai sebagai mata kuliah praktikum. */
const deriveIsLab = (name: string, fallback: boolean): boolean =>
  /^lab(?:\.|\s)/i.test(name.trim()) || fallback;

coursesRouter.get('/', asyncHandler(async (req, res) => {
  const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null;
  const semester = typeof req.query.semester === 'string' ? req.query.semester : null;
  const search = typeof req.query.search === 'string' ? `%${req.query.search.trim()}%` : null;
  const includeArchived = req.query.includeArchived === 'true';

  const rows = await query(
    `SELECT c.id, c.course_name AS courseName, c.semester_code AS semesterCode, c.credits,
            c.is_lab AS isLab, c.needs_validation AS needsValidation,
            ac.id AS categoryId, ac.name AS categoryName,
            ac.is_archive_or_non_prodi AS isArchiveOrNonProdi,
            u.full_name AS lecturerName,
            (SELECT COUNT(*) FROM tasks t WHERE t.course_id = c.id AND t.deleted_at IS NULL) AS taskCount
     FROM courses c
     JOIN academic_categories ac ON ac.id = c.category_id
     LEFT JOIN users u ON u.id = c.lecturer_id
     WHERE c.deleted_at IS NULL AND ac.deleted_at IS NULL
       AND (? IS NULL OR c.category_id = ?)
       AND (? IS NULL OR c.semester_code = ?)
       AND (? IS NULL OR c.course_name LIKE ?)
       AND (? = TRUE OR ac.is_archive_or_non_prodi = FALSE)
     ORDER BY c.semester_code DESC, c.course_name ASC`,
    [categoryId, categoryId, semester, semester, search, search, includeArchived],
  );
  ok(res, rows);
}));

coursesRouter.get('/:id/readiness', requirePermission('submission.view_all'), asyncHandler(async (req, res) => {
  const courseId = Number(req.params.id);
  if (!Number.isSafeInteger(courseId) || courseId < 1) throw notFound('Mata kuliah tidak ditemukan.');

  const courseRows = await query<Array<{
    id: number;
    courseName: string;
    semesterCode: string;
    categoryName: string;
    totalTasks: number;
  }>>(
    `SELECT c.id, c.course_name AS courseName, c.semester_code AS semesterCode,
            ac.name AS categoryName,
            (SELECT COUNT(*) FROM tasks t WHERE t.course_id = c.id AND t.deleted_at IS NULL) AS totalTasks
     FROM courses c
     JOIN academic_categories ac ON ac.id = c.category_id AND ac.deleted_at IS NULL
     WHERE c.id = ? AND c.deleted_at IS NULL`,
    [courseId],
  );
  const course = courseRows[0];
  if (!course) throw notFound('Mata kuliah tidak ditemukan.');

  const [tasks, students] = await Promise.all([
    query<Array<{ id: number; title: string; deadline: Date; targetClass: string | null }>>(
      `SELECT id, title, deadline, target_class AS targetClass
       FROM tasks WHERE course_id = ? AND deleted_at IS NULL
       ORDER BY created_at ASC, id ASC LIMIT 5`,
      [courseId],
    ),
    query<Array<{ id: number; fullName: string; nimOrNidn: string | null; className: string | null }>>(
      `SELECT u.id, u.full_name AS fullName, u.nim_or_nidn AS nimOrNidn, u.class_name AS className
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE r.name = 'mahasiswa' AND u.status = 'active' AND u.deleted_at IS NULL
         AND LOWER(TRIM(u.major)) = LOWER(TRIM(?))
       ORDER BY u.full_name ASC`,
      [course.categoryName],
    ),
  ]);

  const submissions = tasks.length > 0 && students.length > 0
    ? await query<Array<{
      taskId: number;
      studentId: number;
      status: 'not_started' | 'in_progress' | 'submitted' | 'revision_needed' | 'completed';
      submittedAt: Date | null;
      score: string | null;
    }>>(
      `SELECT task_id AS taskId, student_id AS studentId, status,
              submitted_at AS submittedAt, score
       FROM task_submissions
       WHERE task_id IN (${tasks.map(() => '?').join(',')})
         AND student_id IN (${students.map(() => '?').join(',')})`,
      [...tasks.map((task) => task.id), ...students.map((student) => student.id)],
    )
    : [];
  const submissionByPair = new Map(
    submissions.map((submission) => [`${submission.taskId}:${submission.studentId}`, submission]),
  );

  ok(res, {
    course: {
      id: course.id,
      courseName: course.courseName,
      semesterCode: course.semesterCode,
      categoryName: course.categoryName,
    },
    totalTaskCount: Number(course.totalTasks),
    tasks,
    students: students.map((student) => ({
      ...student,
      tasks: tasks.map((task) => {
        const targetClass = task.targetClass?.trim();
        const assigned = !targetClass || targetClass.toLowerCase() === student.className?.trim().toLowerCase();
        const submission = submissionByPair.get(`${task.id}:${student.id}`);
        return {
          taskId: task.id,
          status: !assigned ? 'not_assigned' : submission?.status ?? 'not_started',
          submittedAt: assigned ? submission?.submittedAt ?? null : null,
          score: assigned ? submission?.score ?? null : null,
        };
      }),
    })),
  });
}));

coursesRouter.post('/', authenticate, requirePermission('course.create'), validate(courseSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const isLab = deriveIsLab(p.courseName, p.isLab);
  try {
    const result = await execute(
      `INSERT INTO courses (category_id, lecturer_id, course_name, semester_code, credits, is_lab, needs_validation)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [p.categoryId, p.lecturerId ?? null, p.courseName, p.semesterCode, p.credits, isLab, p.needsValidation],
    );
    await logActivity(req.auth, `Membuat mata kuliah ${p.courseName} (${p.semesterCode})`, Number(result.insertId));
    created(res, { id: Number(result.insertId) }, 'Mata kuliah dibuat.');
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw conflict('Mata kuliah dengan nama, jurusan, dan semester itu sudah ada.');
    }
    throw error;
  }
}));

coursesRouter.patch('/:id', authenticate, requirePermission('course.update'), validate(courseSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const id = Number(req.params.id);
  const isLab = deriveIsLab(p.courseName, p.isLab);
  let affectedRows: number;
  try {
    const result = await execute(
      `UPDATE courses SET category_id=?, lecturer_id=?, course_name=?, semester_code=?, credits=?, is_lab=?, needs_validation=?
       WHERE id=? AND deleted_at IS NULL`,
      [p.categoryId, p.lecturerId ?? null, p.courseName, p.semesterCode, p.credits, isLab, p.needsValidation, id],
    );
    affectedRows = result.affectedRows;
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw conflict('Mata kuliah dengan nama, jurusan, dan semester itu sudah ada.');
    }
    throw error;
  }
  if (affectedRows === 0) throw notFound('Mata kuliah tidak ditemukan.');
  await logActivity(req.auth, `Memperbarui mata kuliah ${p.courseName}`, id);
  ok(res, { id }, 'Mata kuliah diperbarui.');
}));

coursesRouter.delete('/:id', authenticate, requirePermission('course.delete'), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await execute('UPDATE courses SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [id]);
  if (result.affectedRows === 0) throw notFound('Mata kuliah tidak ditemukan.');
  await logActivity(req.auth, `Menghapus (soft delete) mata kuliah #${id}`, id);
  ok(res, { id }, 'Mata kuliah dihapus.');
}));
