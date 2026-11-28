import { Router } from 'express';
import { execute, query } from '../db';
import { scheduleSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { asyncHandler, created, ok } from '../utils/response';
import { badRequest, notFound } from '../utils/errors';
import { logActivity } from '../utils/audit';

export const schedulesRouter = Router();
schedulesRouter.use(authenticate);

schedulesRouter.get('/', asyncHandler(async (req, res) => {
  const courseId = req.query.courseId ? Number(req.query.courseId) : null;
  const rows = await query(
    `SELECT ls.id, ls.course_id AS courseId, ls.module_no AS moduleNo, ls.module_title AS moduleTitle,
            ls.day_of_week AS dayOfWeek, ls.start_time AS startTime, ls.end_time AS endTime,
            ls.room, ls.target_class AS targetClass,
            c.course_name AS courseName, c.semester_code AS semesterCode, c.is_lab AS isLab
     FROM lab_schedules ls JOIN courses c ON c.id = ls.course_id AND c.deleted_at IS NULL
     WHERE ls.deleted_at IS NULL AND (? IS NULL OR ls.course_id = ?)
     ORDER BY FIELD(ls.day_of_week,'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), ls.start_time`,
    [courseId, courseId],
  );
  ok(res, rows);
}));

schedulesRouter.post('/', authenticate, requirePermission('schedule.create'), validate(scheduleSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  if (p.endTime <= p.startTime) throw badRequest('Jam selesai harus setelah jam mulai.');
  const result = await execute(
    `INSERT INTO lab_schedules (course_id, created_by, module_no, module_title, day_of_week, start_time, end_time, room, target_class)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.courseId, (req.auth as { id: number }).id, p.moduleNo, p.moduleTitle, p.dayOfWeek, p.startTime, p.endTime, p.room, p.targetClass ?? null],
  );
  await logActivity(req.auth, `Menambah jadwal kuliah pertemuan ${p.moduleNo}`, p.courseId);
  created(res, { id: Number(result.insertId) }, 'Jadwal kuliah dibuat.');
}));

schedulesRouter.patch('/:id', authenticate, requirePermission('schedule.update'), validate(scheduleSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  if (p.endTime <= p.startTime) throw badRequest('Jam selesai harus setelah jam mulai.');
  const id = Number(req.params.id);
  const result = await execute(
    `UPDATE lab_schedules SET course_id=?, module_no=?, module_title=?, day_of_week=?, start_time=?, end_time=?, room=?, target_class=?
     WHERE id=? AND deleted_at IS NULL`,
    [p.courseId, p.moduleNo, p.moduleTitle, p.dayOfWeek, p.startTime, p.endTime, p.room, p.targetClass ?? null, id],
  );
  if (result.affectedRows === 0) throw notFound('Jadwal tidak ditemukan.');
  ok(res, { id }, 'Jadwal diperbarui.');
}));

schedulesRouter.delete('/:id', authenticate, requirePermission('schedule.delete'), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await execute('UPDATE lab_schedules SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [id]);
  if (result.affectedRows === 0) throw notFound('Jadwal tidak ditemukan.');
  ok(res, { id }, 'Jadwal dihapus.');
}));
