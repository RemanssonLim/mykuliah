import { format, isValid, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { STATUS_LABELS } from '@/constants/config';
import type { StatusFilter, TaskStatus } from '@/types';

export const cx = (...values: Array<string | false | null | undefined>): string =>
  values.filter(Boolean).join(' ');

export function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = value.includes('T') ? parseISO(value) : new Date(value);
  return isValid(date) ? date : null;
}

export const formatDate = (value: string | null | undefined): string => {
  const date = toDate(value);
  return date ? format(date, 'd MMM yyyy', { locale: localeId }) : '—';
};

export const formatDateTime = (value: string | null | undefined): string => {
  const date = toDate(value);
  return date ? format(date, 'd MMM yyyy, HH:mm', { locale: localeId }) : '—';
};

export const formatTime = (value: string): string => value.slice(0, 5);

export function deadlineLabel(value: string): { text: string; urgent: boolean; overdue: boolean } {
  const date = toDate(value);
  if (!date) return { text: '—', urgent: false, overdue: false };
  const difference = date.getTime() - Date.now();
  const overdue = difference <= 0;
  const duration = Math.abs(difference);
  const amount = duration < 60 * 60 * 1000
    ? Math.max(1, Math.ceil(duration / (60 * 1000)))
    : duration < 24 * 60 * 60 * 1000
      ? Math.ceil(duration / (60 * 60 * 1000))
      : Math.ceil(duration / (24 * 60 * 60 * 1000));
  const unit = duration < 60 * 60 * 1000 ? 'menit' : duration < 24 * 60 * 60 * 1000 ? 'jam' : 'hari';
  const relative = `${amount} ${unit}`;

  return {
    text: overdue ? `Terlambat mengumpul ${relative}` : `${relative} sebelum deadline`,
    urgent: !overdue && difference <= 24 * 60 * 60 * 1000,
    overdue,
  };
}

export const statusLabel = (status: TaskStatus | string): string => STATUS_LABELS[status] ?? status;

export const groupFilter = (status: TaskStatus): Exclude<StatusFilter, 'all'> => {
  if (status === 'not_started') return 'belum';
  if (status === 'completed') return 'selesai';
  return 'proses';
};

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const initials = (name: string): string =>
  name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan. Silakan coba lagi.';
}
