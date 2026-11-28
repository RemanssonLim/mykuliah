import api, { uploadFile } from './api';
import type {
  AdminUser, Announcement, ActivityLog, Category, Course, CourseReadiness, DashboardData,
  Permission, ProfileData, RoleRow, Schedule, SubmissionForGrade, Task,
} from '@/types';

const get = <T>(url: string, params?: Record<string, unknown>): Promise<T> =>
  api.get(url, { params }) as unknown as Promise<T>;
const post = <T>(url: string, body?: unknown): Promise<T> => api.post(url, body) as unknown as Promise<T>;
const patch = <T>(url: string, body?: unknown): Promise<T> => api.patch(url, body) as unknown as Promise<T>;
const del = <T>(url: string): Promise<T> => api.delete(url) as unknown as Promise<T>;

export interface CourseInput {
  categoryId: number;
  lecturerId?: number | null;
  courseName: string;
  semesterCode: string;
  credits: number;
  isLab?: boolean;
  needsValidation?: boolean;
}

export interface TaskInput {
  courseId: number;
  labScheduleId?: number | null;
  title: string;
  description: string;
  category: 'daily_task' | 'homework' | 'project' | 'jobsheet';
  targetClass?: string | null;
  deadline: string;
}

function taskFormData(body: TaskInput, attachments: File[]): FormData {
  const form = new FormData();
  form.append('courseId', String(body.courseId));
  if (body.labScheduleId) form.append('labScheduleId', String(body.labScheduleId));
  form.append('title', body.title);
  form.append('description', body.description);
  form.append('category', body.category);
  if (body.targetClass) form.append('targetClass', body.targetClass);
  form.append('deadline', body.deadline);
  attachments.forEach((attachment) => form.append('attachments', attachment));
  return form;
}

export interface ScheduleInput {
  courseId: number;
  moduleNo: number;
  moduleTitle: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room: string;
  targetClass?: string | null;
}

export interface UserInput {
  roleId: number;
  nimOrNidn?: string | null;
  fullName: string;
  major?: string | null;
  className?: string | null;
  semesterCode?: string | null;
  needsValidation?: boolean;
  email: string;
  phone?: string | null;
  password?: string;
  status?: 'active' | 'inactive';
}

export const itemService = {
  // ---- meta & dashboard ----
  categories: () => get<Category[]>('/meta/categories'),
  roles: () => get<RoleRow[]>('/meta/roles'),
  permissions: () => get<Permission[]>('/meta/permissions'),
  dashboard: () => get<DashboardData>('/meta/dashboard'),

  // ---- courses ----
  courses: (params?: Record<string, unknown>) => get<Course[]>('/courses', params),
  courseReadiness: (id: number) => get<CourseReadiness>(`/courses/${id}/readiness`),
  createCourse: (body: CourseInput) => post<{ id: number }>('/courses', body),
  updateCourse: (id: number, body: CourseInput) => patch<{ id: number }>(`/courses/${id}`, body),
  deleteCourse: (id: number) => del<{ id: number }>(`/courses/${id}`),

  // ---- tasks ----
  tasks: (params?: Record<string, unknown>) => get<Task[]>('/tasks', params),
  task: (id: number) => get<Task>(`/tasks/${id}`),
  createTask: (body: TaskInput, attachments?: File[] | null) =>
    attachments && attachments.length > 0
      ? uploadFile<{ id: number }>('/tasks', taskFormData(body, attachments))
      : post<{ id: number }>('/tasks', body),
  updateTask: (id: number, body: TaskInput, attachments?: File[] | null) =>
    attachments && attachments.length > 0
      ? uploadFile<{ id: number }>(`/tasks/${id}`, taskFormData(body, attachments), 'patch')
      : patch<{ id: number }>(`/tasks/${id}`, body),
  taskAttachmentUrl: (taskId: number, attachmentId: number) => `/api/tasks/${taskId}/attachments/${attachmentId}/file`,
  deleteTaskAttachment: (taskId: number, attachmentId: number) => del(`/tasks/${taskId}/attachments/${attachmentId}`),
  deleteTask: (id: number) => del<{ id: number }>(`/tasks/${id}`),

  // ---- schedules ----
  schedules: (params?: Record<string, unknown>) => get<Schedule[]>('/schedules', params),
  createSchedule: (body: ScheduleInput) => post<{ id: number }>('/schedules', body),
  updateSchedule: (id: number, body: ScheduleInput) => patch<{ id: number }>(`/schedules/${id}`, body),
  deleteSchedule: (id: number) => del<{ id: number }>(`/schedules/${id}`),

  // ---- submissions ----
  submitFile: (taskId: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return uploadFile(`/submissions/${taskId}`, form);
  },
  submitUrl: (taskId: number, url: string) => post(`/submissions/${taskId}`, { url }),
  forGrade: (taskId?: number) => get<SubmissionForGrade[]>('/submissions/for-grade', taskId ? { taskId } : undefined),
  grade: (id: number, body: { status: 'completed' | 'revision_needed'; score?: number | null; feedback?: string | null }) =>
    patch(`/submissions/${id}/grade`, body),
  submissionFileUrl: (id: number) => `/api/submissions/${id}/file`,

  // ---- announcements & profile ----
  announcements: () => get<Announcement[]>('/announcements'),
  createAnnouncement: (body: { title: string; message: string; courseId?: number | null; targetClass?: string | null }) =>
    post('/announcements', body),
  deleteAnnouncement: (id: number) => del(`/announcements/${id}`),
  profile: () => get<ProfileData>('/profile'),
  updateContact: (phone: string) => patch('/profile/contact', { phone }),

  // ---- admin ----
  adminUsers: (params?: Record<string, unknown>) => get<AdminUser[]>('/admin/users', params),
  adminCreateUser: (body: UserInput) => post<{ id: number }>('/admin/users', body),
  adminUpdateUser: (id: number, body: Partial<UserInput>) => patch(`/admin/users/${id}`, body),
  adminDeleteUser: (id: number) => del(`/admin/users/${id}`),
  adminCategories: () => get<Category[]>('/admin/categories'),
  adminCreateCategory: (body: { name: string; isArchiveOrNonProdi: boolean }) => post('/admin/categories', body),
  adminUpdateCategory: (id: number, body: { name: string; isArchiveOrNonProdi: boolean }) => patch(`/admin/categories/${id}`, body),
  adminDeleteCategory: (id: number) => del(`/admin/categories/${id}`),
  adminCourses: () => get<Course[]>('/admin/courses'),
  adminRoles: () => get<RoleRow[]>('/admin/roles'),
  adminCreateRole: (body: { name: string; description?: string | null }) => post('/admin/roles', body),
  adminUpdateRolePermissions: (id: number, permissionIds: number[]) => patch(`/admin/roles/${id}/permissions`, { permissionIds }),
  adminLogs: () => get<ActivityLog[]>('/admin/logs'),
};
