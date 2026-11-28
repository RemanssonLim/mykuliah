const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

export function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatTime(value: string | Date): string {
  const date = toDate(value);
  return `${pad(date.getHours())}.${pad(date.getMinutes())}`;
}

export function formatDateLong(value: string | Date): string {
  const date = toDate(value);
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateShort(value: string | Date): string {
  const date = toDate(value);
  return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
}

export function formatDateTime(value: string | Date): string {
  return `${formatDateShort(value)} · ${formatTime(value)}`;
}

export function formatDateNumeric(value: string | Date): string {
  const date = toDate(value);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatDeadline(value: string | Date): string {
  const date = toDate(value);
  return `${formatDateLong(date)} · ${formatTime(date)}`;
}

export function startOfDay(value: string | Date): Date {
  const date = toDate(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: string | Date, b: string | Date): boolean {
  const da = toDate(a);
  const db = toDate(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export function diffInDays(a: string | Date, b: string | Date): number {
  const ms = startOfDay(a).getTime() - startOfDay(b).getTime();
  return Math.round(ms / 86_400_000);
}

export type DeadlineTone = 'overdue' | 'urgent' | 'today' | 'soon' | 'normal' | 'done';

export interface DeadlineInfo {
  label: string;
  short: string;
  tone: DeadlineTone;
}

export function deadlineInfo(deadline: string, status?: string): DeadlineInfo {
  if (status === 'selesai') {
    return { label: 'Selesai', short: 'Selesai', tone: 'done' };
  }

  const now = new Date();
  const due = toDate(deadline);
  const dayDiff = diffInDays(due, now);

  if (due.getTime() < now.getTime() && dayDiff <= 0) {
    return { label: `Terlambat · ${formatTime(due)}`, short: 'Terlambat', tone: 'overdue' };
  }
  const minutesLeft = Math.ceil((due.getTime() - now.getTime()) / 60_000);
  if (minutesLeft <= 20) {
    return { label: `${Math.max(1, minutesLeft)} menit lagi`, short: `${Math.max(1, minutesLeft)} mnt`, tone: 'urgent' };
  }
  if (dayDiff === 0) {
    return { label: `Hari ini · ${formatTime(due)}`, short: 'Hari ini', tone: 'today' };
  }
  if (dayDiff === 1) {
    return { label: `Besok · ${formatTime(due)}`, short: 'Besok', tone: 'soon' };
  }
  if (dayDiff > 1 && dayDiff <= 7) {
    return { label: `${dayDiff} hari lagi · ${formatTime(due)}`, short: `${dayDiff} hari`, tone: 'soon' };
  }
  return { label: `${formatDateShort(due)} · ${formatTime(due)}`, short: formatDateShort(due), tone: 'normal' };
}

export function toDateInput(value: Date): string {
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

export function combineDateAndTime(date: Date, time: Date): Date {
  const result = new Date(date);
  result.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return result;
}

export function relativeUpdated(value: string): string {
  const diff = Date.now() - toDate(value).getTime();
  const minutes = Math.max(1, Math.round(diff / 60_000));
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return formatDateShort(value);
}
