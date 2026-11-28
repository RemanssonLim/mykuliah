import type { TaskStatus } from '@/types';
import { statusLabel } from '@/utils/format';

const TONES: Record<string, string> = {
  not_started: 'badge',
  in_progress: 'badge badge--warning',
  submitted: 'badge badge--info',
  revision_needed: 'badge badge--danger',
  completed: 'badge badge--success',
};

export function StatusBadge({ status }: { status: TaskStatus | string }) {
  return <span className={TONES[status] ?? 'badge'}>{statusLabel(status)}</span>;
}
