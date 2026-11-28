import { z } from 'zod';
import { isValidSubmissionUrl } from './utils/files';

export const SEMESTER_RE = /^(19|20)\d{2}[12]$/;

const semester = z.string().trim().regex(SEMESTER_RE, 'Format semester harus seperti 20261 atau 20252.');
const id = z.coerce.number().int().positive();

export const loginSchema = z.object({
  email: z.string().trim().email('Email tidak valid.').max(150),
  password: z.string().min(1, 'Password wajib diisi.').max(200),
});

export const courseSchema = z.object({
  categoryId: id,
  lecturerId: id.nullable().optional(),
  courseName: z.string().trim().min(3, 'Minimal 3 karakter.').max(200),
  semesterCode: semester,
  credits: z.coerce.number().int().min(1).max(12),
  isLab: z.boolean().optional().default(false),
  needsValidation: z.boolean().optional().default(false),
});

export const taskSchema = z.object({
  courseId: id,
  labScheduleId: id.nullable().optional(),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(1).max(10000),
  category: z.enum(['daily_task', 'homework', 'project', 'jobsheet']),
  targetClass: z.string().trim().max(40).nullable().optional(),
  deadline: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/)),
});

export const scheduleSchema = z.object({
  courseId: id,
  moduleNo: z.coerce.number().int().min(1),
  moduleTitle: z.string().trim().min(2).max(180),
  dayOfWeek: z.enum(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  room: z.string().trim().min(1).max(100),
  targetClass: z.string().trim().max(40).nullable().optional(),
});

export const gradeSchema = z.object({
  status: z.enum(['completed', 'revision_needed']),
  score: z.number().min(0).max(100).nullable().optional(),
  feedback: z.string().trim().max(4000).nullable().optional(),
});

export const announcementSchema = z.object({
  courseId: id.nullable().optional(),
  targetClass: z.string().trim().max(40).nullable().optional(),
  title: z.string().trim().min(3).max(200),
  message: z.string().trim().min(1).max(4000),
});

export const submissionUrlSchema = z.object({
  url: z.string().refine(isValidSubmissionUrl, 'Gunakan URL http/https yang valid (maks. 500 karakter).'),
});

export const userCreateSchema = z.object({
  roleId: id,
  nimOrNidn: z.string().trim().max(40).nullable().optional(),
  fullName: z.string().trim().min(2).max(150),
  major: z.string().trim().max(120).nullable().optional(),
  className: z.string().trim().max(40).nullable().optional(),
  semesterCode: semester.nullable().optional(),
  needsValidation: z.boolean().optional().default(false),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(30).nullable().optional(),
  password: z.string().min(8, 'Minimal 8 karakter.').max(200),
});

export const userUpdateSchema = userCreateSchema.partial().omit({ password: true }).extend({
  password: z.string().min(8).max(200).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const roleSchema = z.object({
  name: z.string().trim().min(2).max(50),
  description: z.string().trim().max(255).nullable().optional(),
});

export const rolePermissionsSchema = z.object({
  permissionIds: z.array(id),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  isArchiveOrNonProdi: z.boolean().optional().default(false),
});

export const profileContactSchema = z.object({
  phone: z.string().trim().max(30).nullable().optional(),
});
