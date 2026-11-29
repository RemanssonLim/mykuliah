export type TaskStatus = 'belum' | 'proses' | 'selesai';
export type TaskCategory = 'harian' | 'pr' | 'proyek' | 'jobsheet';
export type StatusFilter = 'semua' | TaskStatus;

export interface Course {
  id: string;
  name: string;
  short: string;
  lecturer: string;
  category?: string;
  semesterCode?: string;
  credits?: number;
  isLab?: boolean;
  needsValidation?: boolean;
  room: string;
  day: string;
  time: string;
  color: string;
  softColor: string;
}

export interface Schedule {
  id: string;
  courseId: string;
  moduleNo: number;
  moduleTitle: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room: string;
  targetClass?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  courseId: string;
  category: TaskCategory;
  targetClass?: string;
  targetMajor?: string;
  labScheduleId?: string;
  attachments?: TaskAttachment[];
  deadline: string;
  status: TaskStatus;
  score?: string;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskAttachment {
  id: string;
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
}

export type TaskDraft = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;

export interface TaskStats {
  total: number;
  belum: number;
  proses: number;
  selesai: number;
  percent: number;
  dueToday: number;
  overdue: number;
}
