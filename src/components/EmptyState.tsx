import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
  title = 'Belum ada data',
  description = 'Data akan muncul di sini setelah tersedia.',
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="state">
      <div className="state__icon"><Inbox size={26} aria-hidden /></div>
      <p className="state__title">{title}</p>
      <p className="state__text">{description}</p>
      {action}
    </div>
  );
}
