// Role bawaan: mahasiswa/dosen/admin. Admin dapat membuat role custom lewat /admin,
// sehingga tipe tetap menerima string lain tanpa kehilangan autocomplete untuk 3 role utama.
export type Role = 'mahasiswa' | 'dosen' | 'admin' | (string & {});
export type TaskStatus = 'not_started' | 'in_progress' | 'submitted' | 'revision_needed' | 'completed';
export type StatusFilter = 'all' | 'belum' | 'proses' | 'selesai';

export interface AuthUser {
  id: number;
  roleId: number;
  role: Role;
  fullName: string;
  nimOrNidn: string | null;
  major: string | null;
  className: string | null;
  semesterCode: string | null;
  needsValidation: boolean;
  email: string;
  phone: string | null;
  permissions: string[];
}

export interface Category {
  id: number;
  name: string;
  isArchiveOrNonProdi?: boolean | number;
  courseCount?: number;
}

export interface Course {
  id: number;
  courseName: string;
  semesterCode: string;
  credits: number;
  isLab: boolean | number;
  needsValidation: boolean | number;
  categoryId: number;
  categoryName: string;
  isArchiveOrNonProdi?: boolean | number;
  lecturerName?: string | null;
  taskCount?: number;
}

export type ReadinessStatus = TaskStatus | 'not_assigned';

export interface CourseReadiness {
  course: Pick<Course, 'id' | 'courseName' | 'semesterCode' | 'categoryName'>;
  totalTaskCount: number;
  tasks: Array<{
    id: number;
    title: string;
    deadline: string;
    targetClass: string | null;
  }>;
  students: Array<{
    id: number;
    fullName: string;
    nimOrNidn: string | null;
    className: string | null;
    tasks: Array<{
      taskId: number;
      status: ReadinessStatus;
      submittedAt: string | null;
      score: string | null;
    }>;
  }>;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  category: 'daily_task' | 'homework' | 'project' | 'jobsheet';
  deadline: string;
  targetClass: string | null;
  courseId: number;
  labScheduleId: number | null;
  courseName: string;
  semesterCode: string;
  isLab: boolean | number;
  categoryName: string;
  status: TaskStatus;
  submissionId: number | null;
  submissionUrl: string | null;
  fileName: string | null;
  fileExt: string | null;
  submittedAt: string | null;
  score: string | null;
  feedback: string | null;
  gradedAt: string | null;
  attachmentCount?: number;
  attachments?: Schedule[];
  fileAttachments?: TaskAttachment[];
}

export interface TaskAttachment {
  id: number;
  fileName: string;
  fileSizeBytes: number;
  createdAt: string;
}

export interface Schedule {
  id: number;
  courseId: number;
  courseName?: string;
  semesterCode?: string;
  isLab?: boolean | number;
  moduleNo: number;
  moduleTitle: string;
  dayOfWeek: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  startTime: string;
  endTime: string;
  room: string;
  targetClass: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  message: string;
  targetClass: string | null;
  createdAt: string;
  authorName: string | null;
  courseName: string | null;
}

export interface DashboardData {
  user: AuthUser;
  courses: number;
  taskCounts: { belum: number; proses: number; selesai: number };
  upcoming: Task[];
  agenda: Schedule[];
  courseProgress: Array<{ courseId: number; courseName: string; semesterCode: string; total: number; done: number; percent: number }>;
  roleStats: Record<string, number>;
}

export interface ProfileData extends AuthUser {
  faculty: string | null;
  academicYear: number | null;
  birthPlace: string | null;
  birthDate: string | null;
  gender: 'male' | 'female' | 'other' | null;
  address: string | null;
  status: 'active' | 'inactive';
  createdAt: string;
  taskStats: { total: number; done: number; percent: number };
}

export interface SubmissionForGrade {
  id: number;
  status: TaskStatus;
  submissionUrl: string | null;
  fileName: string | null;
  fileExt: string | null;
  submittedAt: string | null;
  score: string | null;
  feedback: string | null;
  studentId: number;
  studentName: string;
  nim: string | null;
  className: string | null;
  needsValidation: number | boolean;
  taskId: number;
  taskTitle: string;
}

export interface AdminUser {
  id: number;
  nimOrNidn: string | null;
  fullName: string;
  major: string | null;
  className: string | null;
  semesterCode: string | null;
  needsValidation: number | boolean;
  email: string;
  phone: string | null;
  status: 'active' | 'inactive';
  createdAt: string;
  roleId: number;
  roleName: Role;
}

export interface Permission {
  id: number;
  code: string;
  description: string;
}

export interface RoleRow {
  id: number;
  name: Role;
  description: string | null;
  permissionCodes: string;
}

export interface ActivityLog {
  id: number;
  recordType: 'activity_log' | 'announcement';
  title: string | null;
  message: string;
  createdAt: string;
  userName: string | null;
}

export interface ApiFailure extends Error {
  code?: string;
  status?: number;
  details?: unknown;
}
