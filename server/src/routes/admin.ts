import { Router } from 'express';
import { execute, query } from '../db';
import { categorySchema, roleSchema, rolePermissionsSchema, userCreateSchema, userUpdateSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { asyncHandler, created, ok } from '../utils/response';
import { badRequest, notFound } from '../utils/errors';
import { hashPassword } from '../utils/password';
import { logActivity } from '../utils/audit';
import type { AuthUser } from '../types';

export const adminRouter = Router();
// Dua lapis: peran admin DAN permission (admin memiliki semua permission).
adminRouter.use(authenticate, requireRole('admin'));

adminRouter.get('/users', asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? `%${req.query.search.trim()}%` : null;
  const role = typeof req.query.role === 'string' ? req.query.role : null;
  const rows = await query(
    `SELECT u.id, u.nim_or_nidn AS nimOrNidn, u.full_name AS fullName, u.major,
            u.class_name AS className, u.semester_code AS semesterCode,
            u.needs_validation AS needsValidation, u.email, u.phone, u.status,
            u.created_at AS createdAt, r.id AS roleId, r.name AS roleName
     FROM users u JOIN roles r ON r.id = u.role_id
     WHERE u.deleted_at IS NULL AND (? IS NULL OR r.name = ?)
       AND (? IS NULL OR u.full_name LIKE ? OR u.nim_or_nidn LIKE ? OR u.email LIKE ?)
     ORDER BY u.id LIMIT 500`,
    [role, role, search, search, search, search],
  );
  ok(res, rows);
}));

adminRouter.post('/users', validate(userCreateSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const result = await execute(
    `INSERT INTO users (role_id, nim_or_nidn, full_name, major, class_name, semester_code,
                        needs_validation, email, phone, password_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.roleId, p.nimOrNidn ?? null, p.fullName, p.major ?? null, p.className ?? null,
     p.semesterCode ?? null, p.needsValidation, p.email.toLowerCase(), p.phone ?? null, hashPassword(p.password)],
  );
  await logActivity(req.auth, `Admin membuat user ${p.fullName}`);
  created(res, { id: Number(result.insertId) }, 'User dibuat.');
}));

adminRouter.patch('/users/:id', validate(userUpdateSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const id = Number(req.params.id);
  const columns: Record<string, string> = {
    roleId: 'role_id', nimOrNidn: 'nim_or_nidn', fullName: 'full_name', major: 'major',
    className: 'class_name', semesterCode: 'semester_code', needsValidation: 'needs_validation',
    email: 'email', phone: 'phone', status: 'status',
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [key, column] of Object.entries(columns)) {
    if (p[key] !== undefined) {
      sets.push(`${column} = ?`);
      values.push(key === 'email' ? String(p[key]).toLowerCase() : p[key]);
    }
  }
  if (p.password) {
    sets.push('password_hash = ?');
    values.push(hashPassword(p.password));
  }
  if (sets.length === 0) throw badRequest('Tidak ada field yang diubah.');
  values.push(id);
  const result = await execute(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, values);
  if (result.affectedRows === 0) throw notFound('User tidak ditemukan.');
  await logActivity(req.auth, `Admin memperbarui user #${id}`);
  ok(res, { id }, 'User diperbarui.');
}));

adminRouter.delete('/users/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (id === (req.auth as AuthUser).id) throw badRequest('Tidak dapat menghapus akun sendiri.');
  const result = await execute('UPDATE users SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [id]);
  if (result.affectedRows === 0) throw notFound('User tidak ditemukan.');
  await logActivity(req.auth, `Admin menghapus (soft delete) user #${id}`);
  ok(res, { id }, 'User dihapus.');
}));

adminRouter.get('/roles', asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT r.id, r.name, r.description,
            COALESCE(GROUP_CONCAT(p.code ORDER BY p.code SEPARATOR ','), '') AS permissionCodes
     FROM roles r
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     GROUP BY r.id ORDER BY r.name`,
  );
  ok(res, rows);
}));

adminRouter.post('/roles', validate(roleSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const result = await execute('INSERT INTO roles (name, description) VALUES (?, ?)', [p.name, p.description ?? null]);
  await logActivity(req.auth, `Admin membuat role ${p.name}`);
  created(res, { id: Number(result.insertId) }, 'Role dibuat.');
}));

adminRouter.patch('/roles/:id/permissions', validate(rolePermissionsSchema), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const ids: number[] = req.parsed.permissionIds;
  const role = await query('SELECT id FROM roles WHERE id = ?', [id]);
  if (role.length === 0) throw notFound('Role tidak ditemukan.');

  await execute('DELETE FROM role_permissions WHERE role_id = ?', [id]);
  for (const permissionId of ids) {
    await execute(
      'INSERT INTO role_permissions (role_id, permission_id) SELECT ?, id FROM permissions WHERE id = ?',
      [id, permissionId],
    );
  }
  await logActivity(req.auth, `Admin memperbarui permission role #${id}`);
  ok(res, { id, count: ids.length }, 'Permission diperbarui.');
}));

adminRouter.get('/categories', asyncHandler(async (_req, res) => {
  ok(res, await query(
    `SELECT id, name, is_archive_or_non_prodi AS isArchiveOrNonProdi,
            (SELECT COUNT(*) FROM courses c WHERE c.category_id = ac.id AND c.deleted_at IS NULL) AS courseCount
     FROM academic_categories ac WHERE deleted_at IS NULL ORDER BY name`,
  ));
}));

adminRouter.post('/categories', validate(categorySchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const result = await execute(
    'INSERT INTO academic_categories (name, is_archive_or_non_prodi) VALUES (?, ?)',
    [p.name, p.isArchiveOrNonProdi],
  );
  ok(res, { id: Number(result.insertId) }, 'Kategori dibuat.');
}));

adminRouter.patch('/categories/:id', validate(categorySchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const id = Number(req.params.id);
  const result = await execute(
    'UPDATE academic_categories SET name = ?, is_archive_or_non_prodi = ? WHERE id = ? AND deleted_at IS NULL',
    [p.name, p.isArchiveOrNonProdi, id],
  );
  if (result.affectedRows === 0) throw notFound('Kategori tidak ditemukan.');
  ok(res, { id }, 'Kategori diperbarui.');
}));

adminRouter.delete('/categories/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const used = await query<{ total: number }[]>('SELECT COUNT(*) AS total FROM courses WHERE category_id = ? AND deleted_at IS NULL', [id]);
  if (Number(used[0]?.total ?? 0) > 0) throw badRequest('Kategori masih digunakan mata kuliah; tidak dapat dihapus.');
  const result = await execute('UPDATE academic_categories SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [id]);
  if (result.affectedRows === 0) throw notFound('Kategori tidak ditemukan.');
  ok(res, { id }, 'Kategori dihapus.');
}));

adminRouter.get('/courses', asyncHandler(async (_req, res) => {
  ok(res, await query(
    `SELECT c.id, c.course_name AS courseName, c.semester_code AS semesterCode, c.credits,
            c.is_lab AS isLab, c.needs_validation AS needsValidation,
            ac.id AS categoryId, ac.name AS categoryName, ac.is_archive_or_non_prodi AS isArchiveOrNonProdi,
            u.full_name AS lecturerName
     FROM courses c JOIN academic_categories ac ON ac.id = c.category_id
     LEFT JOIN users u ON u.id = c.lecturer_id
     WHERE c.deleted_at IS NULL ORDER BY c.semester_code DESC, c.course_name`,
  ));
}));

adminRouter.get('/logs', asyncHandler(async (req, res) => {
  const type = typeof req.query.type === 'string' ? req.query.type : 'activity_log';
  ok(res, await query(
    `SELECT l.id, l.record_type AS recordType, l.title, l.message, l.created_at AS createdAt,
            u.full_name AS userName
     FROM announcements_and_logs l LEFT JOIN users u ON u.id = l.user_id
     WHERE l.record_type = ? ORDER BY l.created_at DESC LIMIT 200`,
    [type],
  ));
}));
