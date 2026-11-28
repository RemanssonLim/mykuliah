import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/utils/format';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  hover?: boolean;
}

export function Card({ padded = false, hover = false, className, children, ...rest }: CardProps) {
  return (
    <div className={cx('card', padded && 'card--pad', hover && 'card--hover', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card__header">
      <div>
        <h2 className="card__title">{title}</h2>
        {subtitle && <p className="muted small mb-0 mt-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('card__body', className)}>{children}</div>;
}
