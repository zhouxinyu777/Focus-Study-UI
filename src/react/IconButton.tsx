import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Button } from './Button.js';
import type { ButtonSize, ButtonVariant } from './Button.js';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  /** Required accessible name for an icon-only control. */
  label: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, variant = 'ghost', size = 'md', loading = false, ...rest },
  ref,
) {
  return (
    <Button
      ref={ref}
      {...rest}
      variant={variant}
      size={size}
      iconOnly
      aria-label={label}
      loading={loading}
    >
      {children}
    </Button>
  );
});

IconButton.displayName = 'IconButton';
