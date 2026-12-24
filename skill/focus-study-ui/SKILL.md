---
name: focus-study-ui
description: Apply the Focus Study UI design system — a dark-first, indigo-lit study desk with semantic tokens, CSS primitives, React components and study patterns. Use when building or reshaping a web UI that should feel calm, focused and consistent with Focus Study UI.
license: UNLICENSED
---

# Focus Study UI

Build new screens from **semantic tokens and existing primitives**, not from ad-hoc colors or a copied screenshot of another app. The design is a dark-first study desk with a deep navy stage, one indigo light source, soft rounded surfaces and quiet feedback. The light theme is a first-class alternative.

## Read first

- `references/design-system.md` — the complete visual and interaction contract.
- `assets/tokens.json` — the generated token map for design tools.
- `assets/focus-study-ui.css` — standalone CSS, including tokens, base, primitives and signature patterns.
- `assets/react/` — the typed React source for every primitive.
- `assets/tokens.css` — token-only CSS if the project already has a reset.

The canonical copy of this system lives in the Focus Study UI repository; these assets are synced from it. If the target project already depends on `focus-study-ui`, use the package instead of copying files.

## When to use

Use this skill when a project wants the Focus Study UI look and feel, or when reviewing a page for consistency with it:

- new pages, auth screens, dashboards, study/quiz flows, settings or empty states
- a theme or palette that is too generic and needs the calm indigo desk atmosphere
- a visual review for spacing, surface depth, focus states and feedback rhythm

Do not pull in KET Words-specific features (vocabulary, quiz engine, Garden effects, account API) as part of the visual system. Those are product features, not tokens or primitives.

## Integration

### React project

1. Prefer `pnpm add focus-study-ui`; if the package is local, build that repo and install it from its path.
2. Import the stylesheet once at the app entry:
   ```ts
   import 'focus-study-ui/styles.css';
   ```
3. Use the typed primitives:
   ```tsx
   import { Button, Card } from 'focus-study-ui';
   ```
   The real exports are `Brand`, `Button`, `Card`, `TextField`, `Toggle`, `SegmentedControl`, `StatusPill`, `Progress`, `MetricStrip`, `Callout`, `EmptyState`, `Dialog` and `IconButton`.

If the package is unavailable, copy `assets/react/` into a local `src/focus-study-ui/` folder and copy `assets/focus-study-ui.css` into the app's global stylesheet. Do not copy only the JSX and then invent new colors.

### Plain HTML / any framework

```html
<link rel="stylesheet" href="path/to/focus-study-ui.css" />

<button class="fs-btn fs-btn--primary">Start a session</button>
```

Use the `fs-` classes from `references/design-system.md`. CSS custom properties may be overridden after import.

### Theme

Dark is the default. Switch the light theme by setting `data-theme="light"` on the root element, or `data-fs-theme="light"` on a wrapper:

```ts
document.documentElement.dataset.theme = 'light';
```

Do not duplicate the component CSS per theme. Override semantic tokens only where a project needs a brand variation.

## Hard rules

1. **Use tokens.** Components must reference `--fs-*` variables, not hardcoded hex values (except palette definitions themselves).
2. **Keep the desk calm.** One primary action per area. Secondary controls are muted or ghost. Do not add loud decorative layers behind content.
3. **Dark first, light supported.** Check both themes after any change; check borders, shadows, focus rings and status pills in both.
4. **Use existing primitives.** Before creating a new class, check `assets/focus-study-ui.css` and the React primitives. Only add a primitive when the same pattern is needed in at least two screens.
5. **Accessibility is part of the primitive.**
   - Buttons and choice rows are real buttons.
   - Icon-only controls use `IconButton` or an explicit `aria-label`.
   - Fields have labels, errors and hints linked with `aria-describedby`.
   - Switches use `role="switch"` and `aria-checked`.
   - Progress exposes `role="progressbar"` and aria values.
   - Feedback that appears dynamically uses `role="status"` or `role="alert"`.
   - Never rely on color alone for selected/correct/wrong states.
   - Preserve the visible focus ring and reduced-motion behavior.
6. **Responsive by default.** Lay out at 390px and 1440px. Use `.fs-grid--2/3/4`, `.fs-container`, and the stack/row helpers rather than nested fixed widths.
7. **No product leakage.** Keep KET Words copy, vocabulary and feature names out of new projects unless the project explicitly asks for them.

## Visual recipes

### Hero / landing

`.fs-hero` + `.fs-hero__pill` + `.fs-hero__title` + `.fs-hero__lead`, followed by `.fs-metrics` and a `.fs-card` or `.fs-grid`. Keep the title fairly short and let the lead stay under ~3 lines.

### Auth screen

A single `Card` containing `Brand`, one eyebrow, one bold welcome line, short lead, two `TextField`s and one full-width primary `Button`. Keep the guest/secondary path quiet and separate from the primary action.

### Study prompt

A `Card` with a small counter eyebrow, a strong prompt title, a vertical stack of `.fs-choice` buttons, primary `Check answer` action and optional `.fs-note` or `Callout` feedback. Use `selected`, `correct` and `wrong` modifiers; do not add particle blooms to routine answers.

### Progress / state card

A `Card` with a title row, one or two `Progress` bars, a row of `StatusPill`s and one `Callout` for the next decision. Use `MetricStrip` for a shared four-column summary rather than separate floating numbers.

### Empty and error states

Use `EmptyState` for calm no-content states, `Callout tone="danger"` for recoverable errors and `Callout tone="success"` for confirmed completion. Keep the copy short and give the next step an obvious action.

## Build and verify

Before finishing any page:

- Test both themes (`data-theme="light"` and dark default).
- Test 390px and 1440px; verify no horizontal overflow.
- Tab through all controls and check the focus ring.
- Check status/error copy is not color-only.
- Check reduced motion: no essential information may depend on animation.
- If the Focus Study UI repo is present, run its `pnpm test`, `pnpm typecheck` and `pnpm build`; use its showcase to compare visual states.
