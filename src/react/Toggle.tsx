import { useId } from 'react';
import { cx } from './utils.js';

export interface ToggleProps {
  label: string;
  hint?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function Toggle({
  label,
  hint,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: ToggleProps) {
  const generatedId = useId();
  const switchId = `${generatedId}-switch`;
  const labelId = `${generatedId}-label`;
  const hintId = hint ? `${generatedId}-hint` : undefined;

  return (
    <div className={cx('fs-switch-field', className)}>
      <div className="fs-switch-field__copy">
        <label htmlFor={switchId} id={labelId} className="fs-switch-field__label">
          {label}
        </label>
        {hint ? (
          <span id={hintId} className="fs-switch-field__hint">
            {hint}
          </span>
        ) : null}
      </div>
      <button
        id={switchId}
        type="button"
        role="switch"
        className="fs-switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={hintId}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
      >
        <span className="fs-switch__thumb" aria-hidden="true" />
      </button>
    </div>
  );
}
