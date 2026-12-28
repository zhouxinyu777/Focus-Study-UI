import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from './utils.js';

export type CalloutTone = 'neutral' | 'info' | 'success' | 'danger' | 'warning';

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: CalloutTone;
  heading?: ReactNode;
}

export function Callout({ tone = 'neutral', heading, children, className, ...rest }: CalloutProps) {
  return (
    <div
      className={cx('fs-callout', tone !== 'neutral' && `fs-callout--${tone}`, className)}
      {...rest}
    >
      {heading ? <p className="fs-callout__title">{heading}</p> : null}
      {children ? <div className="fs-callout__body">{children}</div> : null}
    </div>
  );
}
