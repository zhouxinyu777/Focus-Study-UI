import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Button,
  DEFAULT_SKIN,
  Dialog,
  IconButton,
  Progress,
  SKIN_IDS,
  TextField,
  Toggle,
  getSkin,
  getTheme,
  isSkinId,
  setAppearance,
  setSkin,
  setTheme,
} from '..';

describe('Button and IconButton contracts', () => {
  it('keeps loading and disabled state under caller control', () => {
    const { rerender } = render(
      <Button loading aria-busy={false} className="caller-class" disabled={false}>
        Save
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveClass('fs-btn', 'fs-btn--primary', 'caller-class');
    expect(button).toHaveAttribute('type', 'button');

    rerender(
      <Button disabled aria-busy={false} className="caller-class">
        Save
      </Button>,
    );
    expect(button).toBeDisabled();
    expect(button).not.toHaveAttribute('aria-busy');

    rerender(
      <Button type="submit" className="caller-class">
        Save
      </Button>,
    );
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('type', 'submit');
  });

  it('applies icon button size variants and protects label/loading state', () => {
    const { rerender } = render(
      <IconButton label="Small close" size="sm">
        x
      </IconButton>,
    );
    let button = screen.getByRole('button', { name: 'Small close' });
    expect(button).toHaveClass('fs-btn--icon', 'fs-btn--sm');
    expect(button).not.toHaveClass('fs-btn--md');

    rerender(
      <IconButton label="Medium close" size="md">
        x
      </IconButton>,
    );
    button = screen.getByRole('button', { name: 'Medium close' });
    expect(button).toHaveClass('fs-btn--icon');
    expect(button).not.toHaveClass('fs-btn--sm');
    expect(button).not.toHaveClass('fs-btn--lg');

    rerender(
      <IconButton label="Large close" size="lg" loading disabled={false}>
        x
      </IconButton>,
    );
    button = screen.getByRole('button', { name: 'Large close' });
    expect(button).toHaveClass('fs-btn--icon', 'fs-btn--lg');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-label', 'Large close');
  });

  it('keeps icon button geometry rules for each size in components.css', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const css = readFileSync(resolve(process.cwd(), 'src/styles/components.css'), 'utf8');
    const iconRule = css.match(/\.fs-btn--icon\s*\{[^}]*\}/)?.[0] ?? '';
    const smRule = css.match(/\.fs-btn--icon\.fs-btn--sm\s*\{[^}]*\}/)?.[0] ?? '';
    const lgRule = css.match(/\.fs-btn--icon\.fs-btn--lg\s*\{[^}]*\}/)?.[0] ?? '';
    expect(iconRule).toMatch(/width:\s*38px/);
    expect(smRule).toMatch(/width:\s*30px/);
    expect(lgRule).toMatch(/width:\s*46px/);
  });
});

describe('TextField accessibility wiring', () => {
  it('keeps a hidden label accessible and combines hint/error descriptions', () => {
    render(
      <>
        <TextField
          label="Email address"
          hideLabel
          hint="We never share it."
          error="Enter a valid email."
          aria-describedby="external-note"
        />
        <p id="external-note">External note.</p>
      </>,
    );

    const input = screen.getByRole('textbox', { name: 'Email address' });
    expect(screen.getByText('Email address')).toHaveClass('fs-sr-only');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toEqual(
      expect.arrayContaining([
        'external-note',
        expect.stringMatching(/-hint$/),
        expect.stringMatching(/-error$/),
      ]),
    );
    expect(input).toHaveAccessibleDescription(
      'External note. We never share it. Enter a valid email.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email.');
  });

  it('omits invalid state and description when no hint or error is provided', () => {
    render(<TextField label="Nickname" />);
    const input = screen.getByRole('textbox', { name: 'Nickname' });
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Toggle label interaction', () => {
  it('toggles when the visible label is clicked while keeping the accessible name', async () => {
    const user = userEvent.setup();

    function ToggleDemo() {
      const [checked, setChecked] = useState(false);
      return (
        <Toggle
          label="Sound effects"
          hint="Feedback and game sounds only."
          checked={checked}
          onCheckedChange={setChecked}
        />
      );
    }

    render(<ToggleDemo />);
    const toggle = screen.getByRole('switch', { name: 'Sound effects' });
    expect(toggle).toHaveAccessibleDescription('Feedback and game sounds only.');
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(screen.getByText('Sound effects'));
    expect(toggle).toHaveAttribute('aria-checked', 'true');

    await user.click(screen.getByText('Sound effects'));
    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('does not toggle from its label when disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Toggle
        label="Reduced motion"
        checked={false}
        disabled
        onCheckedChange={onCheckedChange}
      />,
    );

    await user.click(screen.getByText('Reduced motion'));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(screen.getByRole('switch', { name: 'Reduced motion' })).toBeDisabled();
  });
});

describe('Progress value hook', () => {
  it('uses --fs-progress-value instead of an inline width', () => {
    const { container } = render(<Progress label="Review progress" value={42} max={100} />);
    const fill = container.querySelector<HTMLElement>('.fs-progress__fill');
    expect(fill).not.toBeNull();
    expect(fill?.style.getPropertyValue('--fs-progress-value')).toBe('42%');
    expect(fill?.style.width).toBe('');
  });

  it('falls back safely for NaN, zero or negative max and clamps values', () => {
    const { rerender, container } = render(
      <Progress label="Edge progress" value={Number.NaN} max={0} />,
    );
    let progress = screen.getByRole('progressbar', { name: 'Edge progress' });
    expect(progress).toHaveAttribute('aria-valuemax', '100');
    expect(progress).toHaveAttribute('aria-valuenow', '0');
    expect(progress).toHaveAttribute('aria-valuetext', '0%');
    expect(container.querySelector<HTMLElement>('.fs-progress__fill')?.style.getPropertyValue('--fs-progress-value')).toBe('0%');

    rerender(<Progress label="Edge progress" value={14} max={-5} />);
    progress = screen.getByRole('progressbar', { name: 'Edge progress' });
    expect(progress).toHaveAttribute('aria-valuemax', '100');
    expect(progress).toHaveAttribute('aria-valuenow', '14');
    expect(progress).toHaveAttribute('aria-valuetext', '14%');

    rerender(<Progress label="Edge progress" value={-10} max={Number.NaN} />);
    progress = screen.getByRole('progressbar', { name: 'Edge progress' });
    expect(progress).toHaveAttribute('aria-valuenow', '0');
    expect(progress).toHaveAttribute('aria-valuetext', '0%');

    rerender(<Progress label="Edge progress" value={250} max={200} tone="success" />);
    progress = screen.getByRole('progressbar', { name: 'Edge progress' });
    expect(progress).toHaveClass('fs-progress--success');
    expect(progress).toHaveAttribute('aria-valuemax', '200');
    expect(progress).toHaveAttribute('aria-valuenow', '200');
    expect(progress).toHaveAttribute('aria-valuetext', '100%');
  });
});

describe('Dialog native behavior', () => {
  it('forwards a ref, links lead copy and relies on native dialog semantics', async () => {
    const ref = createRef<HTMLDialogElement>();
    render(
      <Dialog
        ref={ref}
        open
        onOpenChange={vi.fn()}
        title="Make room for focus"
        lead="A short lead for the dialog."
      >
        <p>Dialog copy</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Make room for focus' });
    await waitFor(() => expect(dialog).toHaveAttribute('open'));
    expect(ref.current).toBe(dialog);
    expect(dialog).toBeInstanceOf(HTMLDialogElement);
    expect(dialog).not.toHaveAttribute('role');
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(dialog).toHaveAccessibleDescription('A short lead for the dialog.');
    expect(dialog.getAttribute('aria-describedby')).toBe(
      screen.getByText('A short lead for the dialog.').id,
    );
  });

  it('dismisses on cancel, backdrop click and native close when dismissible', async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange} title="Dismiss me">
        <p>Dialog copy</p>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Dismiss me' });
    await waitFor(() => expect(dialog).toHaveAttribute('open'));

    const cancelEvent = new Event('cancel', { cancelable: true });
    fireEvent(dialog, cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    fireEvent.click(screen.getByText('Dialog copy'));
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(dialog);
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    fireEvent(dialog, new Event('close'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('blocks Esc, backdrop click and close event when dismissible is false', async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open dismissible={false} onOpenChange={onOpenChange} title="Stay open">
        <p>Dialog copy</p>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Stay open' });
    await waitFor(() => expect(dialog).toHaveAttribute('open'));
    expect(screen.queryByRole('button', { name: 'Close dialog' })).not.toBeInTheDocument();

    const cancelEvent = new Event('cancel', { cancelable: true });
    fireEvent(dialog, cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
    fireEvent.click(dialog);
    fireEvent(dialog, new Event('close'));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('ignores close events while controlled closed', () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open={false} onOpenChange={onOpenChange} title="Closed dialog">
        <p>Dialog copy</p>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { hidden: true });
    fireEvent(dialog, new Event('close'));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('Skin helper derivation and SSR safety', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete document.documentElement.dataset.fsSkin;
    delete document.documentElement.dataset.theme;
  });

  it('derives isSkinId from SKIN_IDS', () => {
    for (const skin of SKIN_IDS) expect(isSkinId(skin)).toBe(true);
    expect(isSkinId(null)).toBe(false);
    expect(isSkinId(undefined)).toBe(false);
    expect(isSkinId('')).toBe(false);
    expect(isSkinId('Notion')).toBe(false);
  });

  it('keeps setSkin skin-only and setAppearance as the pair-setter', () => {
    setAppearance('focus', 'light');
    expect(getSkin()).toBe('focus');
    expect(getTheme()).toBe('light');

    setSkin('grain');
    expect(getSkin()).toBe('grain');
    expect(getTheme()).toBe('light');

    setTheme('dark');
    expect(getSkin()).toBe('grain');
    expect(getTheme()).toBe('dark');

    setAppearance('xdf', 'light');
    expect(getSkin()).toBe('xdf');
    expect(getTheme()).toBe('light');
  });

  it('falls back to the default skin and signature theme for unknown values', () => {
    document.documentElement.dataset.fsSkin = 'mystery';
    document.documentElement.dataset.theme = 'sepia';
    expect(getSkin()).toBe(DEFAULT_SKIN);
    expect(getSkin()).toBe('focus');
    expect(getTheme()).toBe('dark');

    document.documentElement.dataset.fsSkin = 'notion';
    delete document.documentElement.dataset.theme;
    expect(getTheme()).toBe('light');
  });

  it('returns default appearance getters without a DOM and throws clearly on mutations', () => {
    const explicitRoot = document.createElement('div');
    vi.stubGlobal('document', undefined);
    expect(getSkin()).toBe('focus');
    expect(getTheme()).toBe('dark');

    expect(() => setSkin('notion')).toThrow(
      '[focus-study-ui] setSkin requires a DOM root element',
    );
    expect(() => setTheme('light')).toThrow(
      '[focus-study-ui] setTheme requires a DOM root element',
    );
    expect(() => setAppearance('notion', 'light')).toThrow(
      '[focus-study-ui] setAppearance requires a DOM root element',
    );

    setSkin('notion', explicitRoot);
    expect(explicitRoot.dataset.fsSkin).toBe('notion');
    expect(getSkin(explicitRoot)).toBe('notion');
    expect(getTheme(explicitRoot)).toBe('light');
  });
});