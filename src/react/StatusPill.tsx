import type { HTMLAttributes } from 'react';
import { cx } from './utils.js';

export type StatusTone = 'neutral' | 'info' | 'success' | 'danger' | 'warning';

export interface StatusPillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

export function StatusPill({ tone = 'neutral', className, ...rest }: StatusPillProps) {
  return <span className={cx('fs-pill', `fs-pill--${tone}`, className)} {...rest} />;
}
