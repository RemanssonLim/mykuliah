import { Router } from 'express';
import { execute, query } from '../db';
import { announcementSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { asyncHandler, created, ok } from '../utils/response';
import { notFound } from '../utils/errors';
import { logActivity } from '../utils/audit';
import type { AuthUser } from '../types';

export const announcementsRouter = Router();
announcementsRouter.use(authenticate);

announcementsRouter.get('/', asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const rows = await query(
    `SELECT a.id, a.title, a.message, a.target_class AS targetClass, a.created_at AS createdAt,
            u.full_name AS authorName, c.course_name AS courseName
     FROM announcements_and_logs a
     LEFT JOIN users u ON u.id = a.user_id
     LEFT JOIN courses c ON c.id = a.course_id
     WHERE a.record_type = 'announcement'
       AND (a.target_class IS NULL OR a.target_class = ?)
     ORDER BY a.created_at DESC LIMIT 100`,
    [user.className ?? '__none__'],
  );
  ok(res, rows);
}));

announcementsRouter.post('/', requirePermission('announcement.create'), validate(announcementSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const user = req.auth as AuthUser;
  const result = await execute(
    `INSERT INTO announcements_and_logs (record_type, user_id, course_id, target_class, title, message)
     VALUES ('announcement', ?, ?, ?, ?, ?)`,
    [user.id, p.courseId ?? null, p.targetClass ?? null, p.title, p.message],
  );
  await logActivity(user, `Mengirim pengumuman ${p.title}`, p.courseId ?? null);
  created(res, { id: Number(result.insertId) }, 'Pengumuman terkirim.');
}));

announcementsRouter.delete('/:id', requirePermission('announcement.delete'), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await execute(
    `DELETE FROM announcements_and_logs WHERE id = ? AND record_type = 'announcement'`,
    [id],
  );
  if (result.affectedRows === 0) throw notFound('Pengumuman tidak ditemukan.');
  ok(res, { id }, 'Pengumuman dihapus.');
}));
