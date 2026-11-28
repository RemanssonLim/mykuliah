import { Router } from 'express';
import { execute, query } from '../db';
import { profileContactSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { asyncHandler, ok } from '../utils/response';
import { logActivity } from '../utils/audit';
import type { AuthUser } from '../types';

export const profileRouter = Router();
profileRouter.use(authenticate, requirePermission('profile.view'));

profileRouter.get('/', asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const [rows, profileRows] = await Promise.all([
    query<{ total: number; done: number }[]>(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN COALESCE(s.status,'not_started') = 'completed' THEN 1 ELSE 0 END) AS done
       FROM tasks t
       JOIN courses c ON c.id = t.course_id AND c.deleted_at IS NULL
       LEFT JOIN task_submissions s ON s.task_id = t.id AND s.student_id = ?
       WHERE t.deleted_at IS NULL`,
      [user.id],
    ),
    query<{
      faculty: string | null;
      academicYear: number | null;
      birthPlace: string | null;
      birthDate: Date | null;
      gender: 'male' | 'female' | 'other' | null;
      address: string | null;
      status: 'active' | 'inactive';
      createdAt: Date;
    }[]>(
      `SELECT faculty, academic_year AS academicYear, birth_place AS birthPlace,
              birth_date AS birthDate, gender, address, status, created_at AS createdAt
       FROM users WHERE id = ?`,
      [user.id],
    ),
  ]);
  const profile = profileRows[0];
  if (!profile) throw new Error('Profil pengguna tidak ditemukan.');

  const total = Number(rows[0]?.total ?? 0);
  const done = Number(rows[0]?.done ?? 0);
  ok(res, {
    ...user,
    ...profile,
    taskStats: { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) },
  });
}));

profileRouter.patch('/contact', requirePermission('profile.update_contact'), validate(profileContactSchema), asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  // Email sengaja tidak bisa diubah lewat rute ini (butuh verifikasi admin).
  await execute('UPDATE users SET phone = ? WHERE id = ?', [req.parsed.phone ?? null, user.id]);
  await logActivity(user, 'Memperbarui kontak profil');
  ok(res, { phone: req.parsed.phone ?? null }, 'Kontak diperbarui.');
}));
