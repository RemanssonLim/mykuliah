import { Router } from 'express';
import multer from 'multer';
import { createReadStream } from 'node:fs';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { config } from '../config';
import { execute, query } from '../db';
import { gradeSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';
import { asyncHandler, created, ok } from '../utils/response';
import { badRequest, forbidden, notFound } from '../utils/errors';
import { generateStoredName, isValidSubmissionUrl, validateUploadedFile, mimeForExtension } from '../utils/files';
import { logActivity } from '../utils/audit';
import type { AuthUser } from '../types';

export const submissionsRouter = Router();
submissionsRouter.use(authenticate);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxFileSizeBytes, files: 1 },
});

interface SubmissionRow {
  id: number;
  task_id: number;
  student_id: number;
  status: string;
  submission_url: string | null;
  file_name: string | null;
  file_path: string | null;
  file_ext: string | null;
  submitted_at: Date | null;
  score: string | null;
  feedback: string | null;
}

submissionsRouter.post('/:taskId', requirePermission('task.submit'), upload.single('file'), asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const taskId = Number(req.params.taskId);
  const tasks = await query<{ id: number }[]>('SELECT id FROM tasks WHERE id = ? AND deleted_at IS NULL', [taskId]);
  if (tasks.length === 0) throw notFound('Tugas tidak ditemukan.');

  const file = req.file;
  const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!file && !url) throw badRequest('Pilih berkas atau masukkan URL pengumpulan.');
  if (file && url) throw badRequest('Pilih salah satu: berkas ATAU URL.');
  if (url && !isValidSubmissionUrl(url)) throw badRequest('URL harus http/https yang valid (maks. 500 karakter).');

  let storedName: string | null = null;
  let fileName: string | null = null;
  let ext: string | null = null;
  let size: number | null = null;

  if (file) {
    ext = validateUploadedFile(file);
    storedName = generateStoredName(taskId, user.id, ext);
    fileName = file.originalname.slice(0, 255);
    size = file.size;
    await mkdir(config.uploadDir, { recursive: true });
    await writeFile(join(config.uploadDir, storedName), file.buffer);
  }

  const existing = await query<SubmissionRow[]>(
    'SELECT file_path FROM task_submissions WHERE task_id = ? AND student_id = ?',
    [taskId, user.id],
  );
  const oldPath = existing[0]?.file_path;

  await execute(
    `INSERT INTO task_submissions
       (task_id, student_id, status, submission_url, file_name, file_path, file_ext, file_size_bytes, submitted_at)
     VALUES (?, ?, 'submitted', ?, ?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       status = 'submitted', submission_url = VALUES(submission_url), file_name = VALUES(file_name),
       file_path = VALUES(file_path), file_ext = VALUES(file_ext), file_size_bytes = VALUES(file_size_bytes),
       submitted_at = NOW(), score = NULL, feedback = NULL, graded_by = NULL, graded_at = NULL`,
    [taskId, user.id, url || null, fileName, storedName, ext, size],
  );

  if (oldPath && oldPath !== storedName) {
    await unlink(join(config.uploadDir, basename(oldPath))).catch(() => undefined);
  }

  const rows = await query<SubmissionRow[]>(
    'SELECT * FROM task_submissions WHERE task_id = ? AND student_id = ?',
    [taskId, user.id],
  );
  await logActivity(user, `Mengumpulkan tugas #${taskId}`, null);
  created(res, rows[0], 'Pengumpulan berhasil dikirim.');
}));

submissionsRouter.get('/for-grade', requirePermission('submission.view_all'), asyncHandler(async (req, res) => {
  const taskId = req.query.taskId ? Number(req.query.taskId) : null;
  const status = typeof req.query.status === 'string' ? req.query.status : null;
  const rows = await query(
    `SELECT s.id, s.status, s.submission_url AS submissionUrl, s.file_name AS fileName,
            s.file_ext AS fileExt, s.submitted_at AS submittedAt, s.score, s.feedback,
            u.id AS studentId, u.full_name AS studentName, u.nim_or_nidn AS nim,
            u.class_name AS className, u.needs_validation AS needsValidation,
            t.id AS taskId, t.title AS taskTitle
     FROM task_submissions s
     JOIN users u ON u.id = s.student_id
     JOIN tasks t ON t.id = s.task_id AND t.deleted_at IS NULL
     WHERE (? IS NULL OR s.task_id = ?) AND (? IS NULL OR s.status = ?)
     ORDER BY s.submitted_at DESC`,
    [taskId, taskId, status, status],
  );
  ok(res, rows);
}));

submissionsRouter.patch('/:id/grade', requirePermission('task.grade'), validate(gradeSchema), asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const id = Number(req.params.id);
  const p = req.parsed;
  const result = await execute(
    `UPDATE task_submissions SET status=?, score=?, feedback=?, graded_by=?, graded_at=NOW() WHERE id=?`,
    [p.status, p.score ?? null, p.feedback ?? null, user.id, id],
  );
  if (result.affectedRows === 0) throw notFound('Pengumpulan tidak ditemukan.');
  await logActivity(user, `Menilai pengumpulan #${id}`);
  ok(res, { id }, p.status === 'revision_needed' ? 'Permintaan revisi dikirim.' : 'Nilai tersimpan.');
}));

submissionsRouter.get('/:id/file', asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const id = Number(req.params.id);
  const rows = await query<SubmissionRow[]>(
    `SELECT s.*, t.created_by AS taskCreator FROM task_submissions s
     JOIN tasks t ON t.id = s.task_id WHERE s.id = ?`,
    [id],
  );
  const row = rows[0];
  if (!row || !row.file_path) throw notFound('Berkas tidak ditemukan.');

  const canViewAll = user.permissions.includes('submission.view_all') || user.permissions.includes('task.grade');
  if (!canViewAll && row.student_id !== user.id) throw forbidden();

  const safeName = basename(row.file_path);
  const fullPath = join(config.uploadDir, safeName);
  const info = await stat(fullPath).catch(() => null);
  if (!info?.isFile()) throw notFound('Berkas tidak ditemukan di penyimpanan.');

  const mime = mimeForExtension(row.file_ext);
  res.setHeader('Content-Type', mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(row.file_name ?? 'lampiran')}`);
  res.setHeader('Content-Length', String(info.size));
  createReadStream(fullPath).pipe(res);
}));
