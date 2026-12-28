import { forwardRef, useCallback, useEffect, useId, useRef } from 'react';
import type { MouseEvent, ReactNode, SyntheticEvent } from 'react';
import { IconButton } from './IconButton.js';
import { cx } from './utils.js';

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

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  {
    open,
    onOpenChange,
    title,
    lead,
    children,
    actions,
    dismissible = true,
    className,
  },
  forwardedRef,
) {
  const ref = useRef<HTMLDialogElement>(null);
  const setRef = useCallback(
    (node: HTMLDialogElement | null) => {
      ref.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const generatedId = useId();
  const titleId = `${generatedId}-title`;
  const leadId = lead ? `${generatedId}-lead` : undefined;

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

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (dismissible && event.target === event.currentTarget) onOpenChange(false);
  }

  return (
    <dialog
      ref={setRef}
      className={cx('fs-dialog', className)}
      aria-labelledby={titleId}
      aria-describedby={leadId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      onClose={() => {
        if (open && dismissible) onOpenChange(false);
      }}
    >
      <div className="fs-dialog__body">
        <div className="fs-dialog__head">
          <div className="fs-stack">
            <h2 id={titleId} className="fs-dialog__title">
              {title}
            </h2>
            {lead ? (
              <p id={leadId} className="fs-dialog__lead">
                {lead}
              </p>
            ) : null}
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
});

Dialog.displayName = 'Dialog';
