export const APP_NAME = 'Kuliahku';
export const APP_TAGLINE = 'Kuliah, tugas, dan PR dalam satu tempat.';

export const STATUS_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'belum', label: 'Belum' },
  { value: 'proses', label: 'Proses' },
  { value: 'selesai', label: 'Selesai' },
] as const;

export const STATUS_LABELS: Record<string, string> = {
  not_started: 'Belum',
  in_progress: 'Proses',
  submitted: 'Dikumpulkan',
  revision_needed: 'Perlu Revisi',
  completed: 'Selesai',
};

export const TASK_CATEGORY_LABELS: Record<string, string> = {
  daily_task: 'Tugas Harian',
  homework: 'PR',
  project: 'Tugas Besar',
  jobsheet: 'Jobsheet',
};

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

export const MAX_FILE_LABEL = '25 MB';
export const UPLOAD_ACCEPT = '';
export const UPLOAD_HINT = `Semua format berkas · maks. ${MAX_FILE_LABEL}`;

export const ROLES = ['mahasiswa', 'dosen', 'admin'] as const;
