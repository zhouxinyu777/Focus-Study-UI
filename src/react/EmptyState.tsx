import type { ReactNode } from 'react';
import { cx } from './utils.js';

export interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({ title, children, icon, className }: EmptyStateProps) {
  return (
    <div className={cx('fs-empty', className)}>
      {icon ? (
        <div className="fs-empty__icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <p className="fs-empty__title">{title}</p>
      {children ? <div className="fs-empty__body">{children}</div> : null}
    </div>
  );
}
