import type { ReactNode } from 'react';
import { cx } from './utils.js';

export interface MetricItem {
  label: string;
  value: ReactNode;
}

export interface MetricStripProps {
  items: readonly MetricItem[];
  ariaLabel: string;
  columns?: 3 | 4;
  className?: string;
}

export function MetricStrip({ items, ariaLabel, columns = 4, className }: MetricStripProps) {
  return (
    <div
      className={cx('fs-metrics', columns === 3 && 'fs-metrics--3', className)}
      role="group"
      aria-label={ariaLabel}
    >
      {items.map((item, index) => (
        <div className="fs-metric" key={`${item.label}-${index}`}>
          <span className="fs-metric__value">{item.value}</span>
          <span className="fs-metric__rule" aria-hidden="true" />
          <span className="fs-metric__label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
