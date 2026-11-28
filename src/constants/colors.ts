/** Dipakai untuk grafik/badge; warna utama ada sebagai CSS variable di styles/global.css. */
export const colors = {
  primary: '#4F46E5',
  primarySoft: '#EEF2FF',
  accent: '#06B6D4',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  info: '#2563EB',
  neutral: '#6B7280',
  neutralSoft: '#F3F4F6',
} as const;

export const statusColors = {
  not_started: colors.neutral,
  in_progress: colors.warning,
  submitted: colors.info,
  revision_needed: colors.danger,
  completed: colors.success,
} as const;
