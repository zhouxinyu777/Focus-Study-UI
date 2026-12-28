import type { ReactNode } from 'react';
import { cx } from './utils.js';

const defaultMark = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2.8l2.05 6.3 6.45.55-4.9 4.05 1.65 6.55L12 16.8l-5.25 3.45 1.65-6.55L3.5 9.65l6.45-.55L12 2.8z"
      fill="currentColor"
    />
    <circle cx="18.9" cy="5.4" r="1.35" fill="currentColor" opacity="0.72" />
  </svg>
);

export interface BrandMarkProps {
  children?: ReactNode;
  className?: string;
}

export function BrandMark({ children, className }: BrandMarkProps) {
  return (
    <span className={cx('fs-brand__mark', className)} aria-hidden="true">
      {children ?? defaultMark}
    </span>
  );
}

export interface BrandProps {
  name?: string;
  mark?: ReactNode;
  className?: string;
}

export function Brand({ name = 'Focus Study', mark, className }: BrandProps) {
  return (
    <span className={cx('fs-brand', className)}>
      <BrandMark>{mark}</BrandMark>
      <span className="fs-brand__name">{name}</span>
    </span>
  );
}
