import type { ElementType, HTMLAttributes } from 'react';
import { cx } from './utils.js';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * Render the card as another element. Use `as="a"` or `as="button"` for a clickable card so
   * it is keyboard-reachable and gets the correct semantics.
   */
  as?: ElementType;
  /**
   * Adds visual hover/pointer feedback only. It does not add link or button semantics, keyboard
   * handling or an accessible role — use `as="a"` or `as="button"` for clickable cards.
   */
  interactive?: boolean;
  soft?: boolean;
  flat?: boolean;
}

/** Surface container for grouped content. */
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
