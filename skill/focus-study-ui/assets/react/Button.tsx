import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cx } from './utils.js';

export type ButtonVariant = 'primary' | 'muted' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  iconOnly?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    block = false,
    iconOnly = false,
    loading = false,
    disabled,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      {...rest}
      type={type}
      className={cx(
        'fs-btn',
        `fs-btn--${variant}`,
        size !== 'md' && `fs-btn--${size}`,
        iconOnly && 'fs-btn--icon',
        block && 'fs-btn--block',
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? <span className="fs-spinner" aria-hidden="true" /> : null}
      {children != null ? <span className="fs-btn__content">{children}</span> : null}
    </button>
  );
});

Button.displayName = 'Button';
