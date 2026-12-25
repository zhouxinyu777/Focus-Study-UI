import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  APPEARANCE_THEMES,
  Brand,
  Button,
  Callout,
  Card,
  DEFAULT_SKIN,
  Dialog,
  EmptyState,
  IconButton,
  MetricStrip,
  Progress,
  SKIN_IDS,
  SKINS,
  SegmentedControl,
  StatusPill,
  TextField,
  Toggle,
  getSkin,
  getSkinDefinition,
  getTheme,
  isSkinId,
  setAppearance,
  setSkin,
  setTheme,
} from '..';

describe('Focus Study UI primitives', () => {
  it('renders button variants, loading state and disabled semantics', async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="ghost" onClick={onClick}>
        Next
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Next' });
    expect(button).toHaveClass('fs-btn--ghost');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="ghost" onClick={onClick} loading>
        Next
      </Button>,
    );
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveTextContent('Next');
  });

  it('keeps an icon-only button labelled and usable', () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Close dialog" onClick={onClick}>
        x
      </IconButton>,
    );

    const button = screen.getByRole('button', { name: 'Close dialog' });
    expect(button).toHaveClass('fs-btn--icon');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('associates field label, hint and error with the input', async () => {
    render(
      <TextField
        label="Username"
        hint="Use a name that is easy to remember."
        error="Choose a username."
        placeholder="Your username"
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Username' });
    expect(input).toHaveAccessibleDescription(
      'Use a name that is easy to remember. Choose a username.',
    );
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a username.');
    expect(input).toHaveAttribute('placeholder', 'Your username');
  });

  it('toggles a switch and reports its state', () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Toggle
        label="Sound effects"
        hint="Feedback and game sounds only."
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    const toggle = screen.getByRole('switch', { name: 'Sound effects' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);

    rerender(
      <Toggle
        label="Sound effects"
        hint="Feedback and game sounds only."
        checked
        onCheckedChange={onCheckedChange}
      />,
    );
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('updates a segmented control selection', () => {
    function SegmentedDemo() {
      const [value, setValue] = useState<'study' | 'review' | 'spell'>('study');
      return (
        <SegmentedControl
          label="Session mode"
          options={[
            { value: 'study', label: 'Study' },
            { value: 'review', label: 'Review' },
            { value: 'spell', label: 'Spell' },
          ]}
          value={value}
          onChange={setValue}
        />
      );
    }

    render(<SegmentedDemo />);
    const group = screen.getByRole('group', { name: 'Session mode' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Study' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    expect(screen.getByRole('button', { name: 'Review' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Study' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('clamps progress and exposes an accessible value', () => {
    render(<Progress label="Focus progress" value={14} max={10} />);

    const progress = screen.getByRole('progressbar', { name: 'Focus progress' });
    expect(progress).toHaveAttribute('aria-valuenow', '10');
    expect(progress).toHaveAttribute('aria-valuemax', '10');
    expect(progress).toHaveAttribute('aria-valuetext', '100%');
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders metric, pill, card and empty-state content', () => {
    render(
      <div>
        <MetricStrip
          ariaLabel="Study metrics"
          columns={3}
          items={[
            { label: 'Explored', value: '128' },
            { label: 'Accuracy', value: '86%' },
            { label: 'Review', value: '12' },
          ]}
        />
        <StatusPill tone="success">On track</StatusPill>
        <Card>
          <p>Card copy</p>
        </Card>
        <EmptyState title="Nothing due right now">Come back later.</EmptyState>
      </div>,
    );

    expect(screen.getByRole('group', { name: 'Study metrics' })).toHaveClass('fs-metrics--3');
    expect(screen.getByText('Explored')).toBeInTheDocument();
    expect(screen.getByText('On track')).toHaveClass('fs-pill--success');
    expect(screen.getByText('Card copy').closest('.fs-card')).toBeInTheDocument();
    expect(screen.getByText('Nothing due right now')).toBeInTheDocument();
    expect(screen.getByText('Come back later.')).toBeInTheDocument();
  });

  it('renders a brand, callout tones and a dialog with a close action', async () => {
    const onOpenChange = vi.fn();
    render(
      <div>
        <Brand name="Focus Study" />
        <Callout tone="info" heading="Review round">
          Missed words return after the first pass.
        </Callout>
        <Dialog open onOpenChange={onOpenChange} title="Make room for focus">
          <p>Dialog copy</p>
        </Dialog>
      </div>,
    );

    expect(screen.getByText('Focus Study')).toHaveClass('fs-brand__name');
    expect(screen.getByText('Review round')).toHaveClass('fs-callout__title');
    expect(screen.getByText('Missed words return after the first pass.')).toBeInTheDocument();

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('open');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('Focus Study UI skins', () => {
  afterEach(() => {
    delete document.documentElement.dataset.fsSkin;
    delete document.documentElement.dataset.theme;
  });

  it('publishes all four skin families and their signature themes', () => {
    expect(SKIN_IDS).toEqual(['focus', 'notion', 'grain', 'xdf']);
    expect(APPEARANCE_THEMES).toEqual(['dark', 'light']);
    expect(SKINS.map((skin) => skin.id)).toEqual(['focus', 'notion', 'grain', 'xdf']);
    expect(getSkinDefinition('focus')).toMatchObject({
      label: 'Focus Indigo',
      defaultTheme: 'dark',
      themes: { dark: 'Indigo Night', light: 'Indigo Day' },
    });
    expect(getSkinDefinition('notion')).toMatchObject({
      label: 'Notion',
      defaultTheme: 'light',
      themes: { dark: 'Notion Ink', light: 'Notion Paper' },
    });
    expect(getSkinDefinition('grain')).toMatchObject({
      label: 'Grain',
      defaultTheme: 'light',
      themes: { dark: 'Grain Night', light: 'Grain Mint' },
    });
    expect(getSkinDefinition('xdf')).toMatchObject({
      label: 'XDF',
      defaultTheme: 'light',
      themes: { dark: 'XDF Night', light: 'XDF Green' },
    });
  });

  it('sets and reads a skin and theme together', () => {
    setAppearance('notion', 'dark');
    expect(document.documentElement.dataset.fsSkin).toBe('notion');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(getSkin()).toBe('notion');
    expect(getTheme()).toBe('dark');
  });

  it('falls back to the signature theme when only a skin is set', () => {
    setSkin('notion');
    expect(getSkin()).toBe('notion');
    expect(getTheme()).toBe('light');

    setSkin('grain');
    expect(getSkin()).toBe('grain');
    expect(getTheme()).toBe('light');

    setSkin('xdf');
    expect(getSkin()).toBe('xdf');
    expect(getTheme()).toBe('light');

    setTheme('dark');
    expect(getTheme()).toBe('dark');
  });

  it('treats unknown skin values as the default skin', () => {
    expect(isSkinId('notion')).toBe(true);
    expect(isSkinId('grain')).toBe(true);
    expect(isSkinId('xdf')).toBe(true);
    expect(isSkinId('other')).toBe(false);

    const customRoot = document.createElement('div');
    customRoot.dataset.fsSkin = 'unknown';
    expect(getSkin(customRoot)).toBe(DEFAULT_SKIN);
    expect(getTheme(customRoot)).toBe('dark');
  });
});
