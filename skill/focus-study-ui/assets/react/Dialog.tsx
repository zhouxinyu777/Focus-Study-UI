import { useEffect, useId, useRef } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
import { IconButton } from './IconButton';
import { cx } from './utils';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  dismissible?: boolean;
  className?: string;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  lead,
  children,
  actions,
  dismissible = true,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const generatedId = useId();
  const titleId = `${generatedId}-title`;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    if (dismissible) onOpenChange(false);
  }

  return (
    <dialog
      ref={ref}
      className={cx('fs-dialog', className)}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={() => {
        if (open) onOpenChange(false);
      }}
    >
      <div className="fs-dialog__body">
        <div className="fs-dialog__head">
          <div className="fs-stack">
            <h2 id={titleId} className="fs-dialog__title">
              {title}
            </h2>
            {lead ? <p className="fs-dialog__lead">{lead}</p> : null}
          </div>
          {dismissible ? (
            <IconButton label="Close dialog" onClick={() => onOpenChange(false)}>
              <span aria-hidden="true">×</span>
            </IconButton>
          ) : null}
        </div>
        {children ? <div className="fs-dialog__content">{children}</div> : null}
        {actions ? <div className="fs-dialog__actions">{actions}</div> : null}
      </div>
    </dialog>
  );
}
