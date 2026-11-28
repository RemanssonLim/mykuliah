import type { RowDataPacket } from 'mysql2';

export interface TaskRow extends RowDataPacket {
  id: number;
  title: string;
  description: string;
  category: 'daily_task' | 'homework' | 'project' | 'jobsheet';
  deadline: Date;
  targetClass: string | null;
  courseId: number;
  labScheduleId: number | null;
  courseName: string;
  semesterCode: string;
  isLab: number | boolean;
  categoryName: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'revision_needed' | 'completed';
  submissionId: number | null;
  submissionUrl: string | null;
  fileName: string | null;
  fileExt: string | null;
  submittedAt: Date | null;
  score: string | null;
  feedback: string | null;
  gradedAt: Date | null;
  attachmentCount: number;
}

/**
 * Satu query untuk semua peran: jika studentId null, submission tidak ikut tergabung
 * sehingga status menjadi 'not_started' (dipakai tampilan dosen).
 */
export function taskSelect(studentId: number | null): { from: string; params: unknown[] } {
  return {
    from: `FROM tasks t
      JOIN courses c ON c.id = t.course_id AND c.deleted_at IS NULL
      JOIN academic_categories ac ON ac.id = c.category_id AND ac.deleted_at IS NULL
      LEFT JOIN task_submissions s ON s.task_id = t.id AND s.student_id = ?`,
    params: [studentId],
  };
}

export const TASK_COLUMNS = `SELECT t.id, t.title, t.description, t.category, t.deadline,
  t.target_class AS targetClass, t.course_id AS courseId, t.lab_schedule_id AS labScheduleId,
  c.course_name AS courseName, c.semester_code AS semesterCode, c.is_lab AS isLab,
  ac.name AS categoryName, COALESCE(s.status, 'not_started') AS status,
  s.id AS submissionId, s.submission_url AS submissionUrl, s.file_name AS fileName,
  s.file_ext AS fileExt, s.submitted_at AS submittedAt, s.score, s.feedback,
  s.graded_at AS gradedAt,
  (SELECT COUNT(*) FROM task_attachments ta WHERE ta.task_id = t.id) AS attachmentCount`;
