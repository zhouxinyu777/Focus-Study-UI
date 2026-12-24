import type { ElementType, HTMLAttributes } from 'react';
import { cx } from './utils';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  interactive?: boolean;
  soft?: boolean;
  flat?: boolean;
}

export function Card({
  as: Component = 'div',
  interactive = false,
  soft = false,
  flat = false,
  className,
  ...rest
}: CardProps) {
  return (
    <Component
      className={cx(
        'fs-card',
        soft && 'fs-card--soft',
        flat && 'fs-card--flat',
        interactive && 'fs-card--interactive',
        className,
      )}
      {...rest}
    />
  );
}
