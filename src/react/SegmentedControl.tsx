import { useId } from 'react';
import type { ReactNode } from 'react';
import { cx } from './utils.js';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  hideLabel?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  hideLabel = false,
  className,
}: SegmentedControlProps<T>) {
  const generatedId = useId();
  const labelId = `${generatedId}-label`;

  return (
    <div className={cx('fs-field', className)}>
      <span id={labelId} className={hideLabel ? 'fs-sr-only' : 'fs-field__label'}>
        {label}
      </span>
      <div className="fs-segmented" role="group" aria-labelledby={labelId}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="fs-segmented__button"
            aria-pressed={option.value === value}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
