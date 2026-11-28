import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import type { ResultSetHeader } from 'mysql2';
import { execute, pool, query } from '../db';
import { config } from '../config';
import { taskSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requireAnyPermission, requirePermission } from '../middleware/rbac';
import { asyncHandler, created, ok } from '../utils/response';
import { badRequest, notFound } from '../utils/errors';
import { logActivity } from '../utils/audit';
import { sanitizeFileName, validateUploadedFile } from '../utils/files';
import { TASK_COLUMNS, taskSelect, type TaskRow } from '../queries';
import type { AuthUser } from '../types';

export const tasksRouter = Router();
tasksRouter.use(authenticate, requireAnyPermission('task.view', 'task.create', 'task.grade'));

const uploadAttachments = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxFileSizeBytes, files: 8 },
});

const filesFrom = (req: { files?: unknown }): Express.Multer.File[] => {
  const files = req.files;
  if (Array.isArray(files)) return files as Express.Multer.File[];
  if (!files || typeof files !== 'object') return [];
  return Object.values(files as Record<string, Express.Multer.File[]>).flat();
};

const studentIdFor = (user: AuthUser): number | null => (user.role === 'mahasiswa' ? user.id : null);

async function saveTask(
  user: AuthUser,
  values: typeof taskSchema._output,
  attachments: Express.Multer.File[],
  taskId?: number,
): Promise<number> {
  attachments.forEach((attachment) => validateUploadedFile(attachment));

  const connection = await pool.getConnection();
  const storedNames: string[] = [];
  try {
    await connection.beginTransaction();
    let id = taskId;
    if (taskId) {
      const [result] = await connection.execute<ResultSetHeader>(
        `UPDATE tasks SET course_id=?, lab_schedule_id=?, title=?, description=?, category=?, target_class=?, deadline=?
         WHERE id=? AND deleted_at IS NULL`,
        [values.courseId, values.labScheduleId ?? null, values.title, values.description, values.category, values.targetClass ?? null, new Date(values.deadline), taskId],
      );
      if (result.affectedRows === 0) throw notFound('Tugas tidak ditemukan.');
    } else {
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO tasks (course_id, lab_schedule_id, created_by, title, description, category, target_class, deadline)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [values.courseId, values.labScheduleId ?? null, user.id, values.title, values.description, values.category, values.targetClass ?? null, new Date(values.deadline)],
      );
      id = result.insertId;
    }

    if (!id) throw new Error('Tugas tersimpan tanpa ID.');

    if (attachments.length > 0) {
      await mkdir(config.uploadDir, { recursive: true });
      for (const attachment of attachments) {
        const storedName = randomUUID();
        await writeFile(join(config.uploadDir, storedName), attachment.buffer);
        storedNames.push(storedName);
        await connection.execute(
          'INSERT INTO task_attachments (task_id, file_name, file_path, file_size_bytes) VALUES (?, ?, ?, ?)',
          [id, sanitizeFileName(attachment.originalname), storedName, attachment.size],
        );
      }
    }

    await connection.commit();
    return Number(id);
  } catch (error) {
    await connection.rollback();
    await Promise.all(storedNames.map((storedName) =>
      unlink(join(config.uploadDir, storedName)).catch((cleanupError) => {
        console.error('[upload] Gagal membersihkan lampiran tugas sementara:', cleanupError);
      })));
    throw error;
  } finally {
    connection.release();
  }
}

tasksRouter.get('/', asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const status = typeof req.query.status === 'string' ? req.query.status : 'all';
  const courseId = req.query.courseId ? Number(req.query.courseId) : null;
  const search = typeof req.query.search === 'string' ? `%${req.query.search.trim()}%` : null;
  const { from, params } = taskSelect(studentIdFor(user));

  const statusClause =
    status === 'belum' ? `AND COALESCE(s.status,'not_started') = 'not_started'`
    : status === 'proses' ? `AND COALESCE(s.status,'not_started') IN ('in_progress','submitted','revision_needed')`
    : status === 'selesai' ? `AND COALESCE(s.status,'not_started') = 'completed'`
    : '';

  const rows = await query<TaskRow[]>(
    `${TASK_COLUMNS} ${from}
     WHERE t.deleted_at IS NULL AND (? IS NULL OR t.course_id = ?)
       AND (? IS NULL OR t.title LIKE ?) ${statusClause}
     ORDER BY t.deadline ASC`,
    [...params, courseId, courseId, search, search],
  );
  ok(res, rows);
}));

tasksRouter.get('/:id/attachments/:attachmentId/file', asyncHandler(async (req, res) => {
  const taskId = Number(req.params.id);
  const attachmentId = Number(req.params.attachmentId);
  const rows = await query<Array<{ file_name: string; file_path: string; file_size_bytes: number }>>(
    `SELECT a.file_name, a.file_path, a.file_size_bytes
     FROM task_attachments a JOIN tasks t ON t.id = a.task_id
     WHERE a.id = ? AND a.task_id = ? AND t.deleted_at IS NULL`,
    [attachmentId, taskId],
  );
  const attachment = rows[0];
  if (!attachment) throw notFound('Lampiran tugas tidak ditemukan.');

  const fullPath = join(config.uploadDir, basename(attachment.file_path));
  let info;
  try {
    info = await stat(fullPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw notFound('Lampiran tidak ditemukan di penyimpanan.');
    throw error;
  }
  if (!info.isFile()) throw notFound('Lampiran tidak ditemukan di penyimpanan.');

  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(attachment.file_name)}`);
  res.setHeader('Content-Length', String(info.size));
  createReadStream(fullPath).pipe(res);
}));

tasksRouter.get('/:id', asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const id = Number(req.params.id);
  const { from, params } = taskSelect(studentIdFor(user));
  const rows = await query<TaskRow[]>(
    `${TASK_COLUMNS} ${from} WHERE t.id = ? AND t.deleted_at IS NULL LIMIT 1`,
    [...params, id],
  );
  const task = rows[0];
  if (!task) throw notFound('Tugas tidak ditemukan.');

  let attachments: unknown[] = [];
  if (task.labScheduleId) {
    attachments = await query(
      `SELECT id, course_id AS courseId, module_no AS moduleNo, module_title AS moduleTitle,
              day_of_week AS dayOfWeek, start_time AS startTime, end_time AS endTime,
              room, target_class AS targetClass
       FROM lab_schedules WHERE id = ?`,
      [task.labScheduleId],
    );
  }
  const fileAttachments = await query<Array<{ id: number; fileName: string; fileSizeBytes: number; createdAt: Date }>>(
    `SELECT id, file_name AS fileName, file_size_bytes AS fileSizeBytes, created_at AS createdAt
     FROM task_attachments WHERE task_id = ? ORDER BY created_at, id`,
    [id],
  );
  ok(res, { ...task, attachments, fileAttachments });
}));

tasksRouter.post('/', authenticate, requirePermission('task.create'), uploadAttachments.any(), validate(taskSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const deadline = new Date(p.deadline);
  if (Number.isNaN(deadline.getTime())) throw badRequest('Format deadline tidak valid.');
  const id = await saveTask(req.auth as AuthUser, p, filesFrom(req));
  await logActivity(req.auth, `Membroadcast tugas ${p.title}`, p.courseId);
  created(res, { id }, 'Tugas berhasil dibroadcast.');
}));

tasksRouter.patch('/:id', authenticate, requirePermission('task.update'), uploadAttachments.any(), validate(taskSchema), asyncHandler(async (req, res) => {
  const p = req.parsed;
  const id = Number(req.params.id);
  if (Number.isNaN(new Date(p.deadline).getTime())) throw badRequest('Format deadline tidak valid.');
  await saveTask(req.auth as AuthUser, p, filesFrom(req), id);
  ok(res, { id }, 'Tugas diperbarui.');
}));

tasksRouter.delete('/:id/attachments/:attachmentId', authenticate, requirePermission('task.update'), asyncHandler(async (req, res) => {
  const taskId = Number(req.params.id);
  const attachmentId = Number(req.params.attachmentId);
  const rows = await query<Array<{ file_path: string; file_name: string }>>(
    `SELECT a.file_path, a.file_name FROM task_attachments a
     JOIN tasks t ON t.id = a.task_id AND t.deleted_at IS NULL
     WHERE a.id = ? AND a.task_id = ?`,
    [attachmentId, taskId],
  );
  const attachment = rows[0];
  if (!attachment) throw notFound('Lampiran tugas tidak ditemukan.');

  await execute('DELETE FROM task_attachments WHERE id = ?', [attachmentId]);
  await unlink(join(config.uploadDir, basename(attachment.file_path))).catch(() => undefined);
  await logActivity(req.auth, `Menghapus lampiran ${attachment.file_name} pada tugas #${taskId}`);
  ok(res, { id: attachmentId }, 'Lampiran dihapus.');
}));

tasksRouter.delete('/:id', authenticate, requirePermission('task.delete'), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await execute('UPDATE tasks SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [id]);
  if (result.affectedRows === 0) throw notFound('Tugas tidak ditemukan.');
  await logActivity(req.auth, `Menghapus tugas #${id}`);
  ok(res, { id }, 'Tugas dihapus.');
}));
