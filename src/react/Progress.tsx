import type { CSSProperties } from 'react';
import { cx } from './utils.js';

export type ProgressTone = 'accent' | 'success' | 'danger';

export interface ProgressProps {
  label: string;
  value: number;
  max?: number;
  showValue?: boolean;
  tone?: ProgressTone;
  className?: string;
}

export function Progress({
  label,
  value,
  max = 100,
  showValue = true,
  tone = 'accent',
  className,
}: ProgressProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const numericValue = Number.isFinite(value) ? value : 0;
  const clamped = Math.min(Math.max(numericValue, 0), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div
      className={cx('fs-progress', tone !== 'accent' && `fs-progress--${tone}`, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={`${percent}%`}
    >
      <div className="fs-progress__meta">
        <span>{label}</span>
        {showValue ? <span className="fs-progress__value">{percent}%</span> : null}
      </div>
      <div className="fs-progress__track" aria-hidden="true">
        <div
          className="fs-progress__fill"
          style={{ '--fs-progress-value': `${percent}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}
