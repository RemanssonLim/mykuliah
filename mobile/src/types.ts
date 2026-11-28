export type TaskStatus = 'belum' | 'proses' | 'selesai';
export type TaskCategory = 'harian' | 'pr' | 'proyek' | 'jobsheet';
export type StatusFilter = 'semua' | TaskStatus;

export interface Course {
  id: string;
  name: string;
  short: string;
  lecturer: string;
  room: string;
  day: string;
  time: string;
  color: string;
  softColor: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  courseId: string;
  category: TaskCategory;
  deadline: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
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
