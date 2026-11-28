import { Router } from 'express';
import { query } from '../db';
import type { AuthUser } from '../types';
import type { TaskRow } from '../queries';
import { TASK_COLUMNS, taskSelect } from '../queries';
import { authenticate } from '../middleware/auth';
import { asyncHandler, ok } from '../utils/response';

export const metaRouter = Router();
metaRouter.use(authenticate);

metaRouter.get('/categories', asyncHandler(async (_req, res) => {
  const rows = await query(
    `SELECT id, name, is_archive_or_non_prodi AS isArchiveOrNonProdi
     FROM academic_categories WHERE deleted_at IS NULL ORDER BY name`,
  );
  ok(res, rows);
}));

metaRouter.get('/roles', asyncHandler(async (_req, res) => {
  ok(res, await query(
    `SELECT r.id, r.name, r.description,
            COALESCE(GROUP_CONCAT(p.code ORDER BY p.code SEPARATOR ','), '') AS permissionCodes
     FROM roles r
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     GROUP BY r.id ORDER BY r.name`,
  ));
}));

metaRouter.get('/permissions', asyncHandler(async (_req, res) => {
  ok(res, await query('SELECT id, code, description FROM permissions ORDER BY code'));
}));

metaRouter.get('/dashboard', asyncHandler(async (req, res) => {
  const user = req.auth as AuthUser;
  const studentId = user.role === 'mahasiswa' ? user.id : null;
  const { from, params } = taskSelect(studentId);

  const [courseRows, taskRows, scheduleRows] = await Promise.all([
    query<{ total: number }[]>(
      `SELECT COUNT(*) AS total FROM courses WHERE deleted_at IS NULL`,
    ),
    query<TaskRow[]>(`${TASK_COLUMNS} ${from} WHERE t.deleted_at IS NULL ORDER BY t.deadline ASC`, params),
    query(
      `SELECT ls.id, ls.module_no AS moduleNo, ls.module_title AS moduleTitle, ls.day_of_week AS dayOfWeek,
              ls.start_time AS startTime, ls.end_time AS endTime, ls.room, ls.target_class AS targetClass,
              c.id AS courseId, c.course_name AS courseName,
               c.semester_code AS semesterCode, c.is_lab AS isLab
       FROM lab_schedules ls JOIN courses c ON c.id = ls.course_id AND c.deleted_at IS NULL
       WHERE ls.deleted_at IS NULL ORDER BY FIELD(ls.day_of_week,'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), ls.start_time`,
    ),
  ]);

  const statusCount = (status: string) => taskRows.filter((t) => t.status === status).length;
  const counts = {
    belum: taskRows.filter((t) => t.status === 'not_started').length,
    proses: taskRows.filter((t) => ['in_progress', 'submitted', 'revision_needed'].includes(t.status)).length,
    selesai: statusCount('completed'),
  };

  const now = Date.now();
  const upcoming = taskRows
    .filter((t) => new Date(t.deadline).getTime() >= now)
    .slice(0, 6);

  const progressMap = new Map<number, { courseId: number; courseName: string; semesterCode: string; total: number; done: number }>();
  for (const task of taskRows) {
    const entry = progressMap.get(task.courseId) ?? {
      courseId: task.courseId,
      courseName: task.courseName,
      semesterCode: task.semesterCode,
      total: 0,
      done: 0,
    };
    entry.total += 1;
    if (task.status === 'completed') entry.done += 1;
    progressMap.set(task.courseId, entry);
  }
  const courseProgress = [...progressMap.values()].map((entry) => ({
    ...entry,
    percent: entry.total === 0 ? 0 : Math.round((entry.done / entry.total) * 100),
  }));

  let roleStats: Record<string, number> = {};
  if (user.role === 'dosen' || user.role === 'admin') {
    const [grading, students, announcements] = await Promise.all([
      query<{ total: number }[]>(
        `SELECT COUNT(*) AS total FROM task_submissions s
         JOIN tasks t ON t.id = s.task_id AND t.deleted_at IS NULL
         WHERE t.created_by = ? AND s.status = 'submitted'`,
        [user.id],
      ),
      query<{ total: number }[]>(`SELECT COUNT(*) AS total FROM users WHERE role_id = (SELECT id FROM roles WHERE name='mahasiswa') AND deleted_at IS NULL`),
      query<{ total: number }[]>(`SELECT COUNT(*) AS total FROM announcements_and_logs WHERE record_type='announcement'`),
    ]);
    roleStats = {
      perluDinilai: Number(grading[0]?.total ?? 0),
      mahasiswa: Number(students[0]?.total ?? 0),
      pengumuman: Number(announcements[0]?.total ?? 0),
    };
  }

  ok(res, {
    user,
    courses: Number(courseRows[0]?.total ?? 0),
    taskCounts: counts,
    upcoming,
    agenda: scheduleRows,
    courseProgress,
    roleStats,
  });
}));
