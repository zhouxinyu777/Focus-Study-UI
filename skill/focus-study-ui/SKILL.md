---
name: focus-study-ui
description: Apply the Focus Study UI design system — a study desk with four color skins (Focus Indigo, Notion, Grain and XDF), semantic tokens, CSS primitives, React components and study patterns. Use when building or reshaping a web UI that should feel calm, focused and consistent with Focus Study UI, or when switching between its skins.
license: UNLICENSED
---

# Focus Study UI

Build new screens from **semantic tokens and existing primitives**, not from ad-hoc colors or a copied screenshot of another app. The design is a study desk with a deep indigo stage in Focus Indigo, a paper/ink palette in Notion, a mint-lit palette in Grain, and XDF's green/teal plus orange/yellow brand spectrum, with soft rounded surfaces and quiet feedback.

**Skins** are color patterns: Focus Indigo (default), Notion, Grain and XDF. Each has a light and dark mode; geometry, type, spacing and motion stay constant. Never hard-code a skin's colors into a component.

## Read first

- `references/design-system.md` — the complete visual and interaction contract.
- `references/skins.md` — all four skins, their source palette extraction, semantic mappings and accessible derivatives.
- `assets/tokens.json` — the generated token map for design tools.
- `assets/focus-study-ui.css` — standalone CSS, including tokens, base, primitives and signature patterns.
- `assets/react/` — the typed React source for every primitive.
- `assets/tokens.css` — token-only CSS if the project already has a reset. If you use it without `assets/focus-study-ui.css`, also copy the base-layer rules (box-sizing, `font: inherit`, focus-visible outlines, reduced motion and `.fs-*` utilities) from `references/design-system.md`; `tokens.css` alone is not a complete component setup.

The canonical copy of this system lives in the Focus Study UI repository; these assets are synced from it. If the target project already depends on `focus-study-ui`, use the package instead of copying files.

## When to use

Use this skill when a project wants the Focus Study UI look and feel, or when reviewing a page for consistency with it:

- new pages, auth screens, dashboards, study/quiz flows, settings or empty states
- a theme or palette that is too generic and needs the calm Focus Indigo, paper-bright Notion, mint-lit Grain or XDF green/orange brand atmosphere
- switching between Focus Indigo, Notion, Grain and XDF, or adding a theme-mode control
- a visual review for spacing, surface depth, focus states and feedback rhythm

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
   The real component exports are `Brand`, `BrandMark`, `Button`, `Card`, `TextField`, `Toggle`, `SegmentedControl`, `StatusPill`, `Progress`, `MetricStrip`, `Callout`, `EmptyState`, `Dialog` and `IconButton` (14 component exports: 13 primitives plus `BrandMark`). Skin helpers: `SKINS`, `SKIN_IDS`, `APPEARANCE_THEMES`, `DEFAULT_SKIN`, `isSkinId`, `setAppearance`, `setSkin`, `setTheme`, `getSkin`, `getTheme`, `getSkinDefinition`.

If the package is unavailable, copy `assets/react/` into a local `src/focus-study-ui/` folder and copy `assets/focus-study-ui.css` into the app's global stylesheet. Do not copy only the JSX and then invent new colors.

### Plain HTML / any framework

```html
<link rel="stylesheet" href="path/to/focus-study-ui.css" />

<button class="fs-btn fs-btn--primary">Start a session</button>
```

Use the `fs-` classes from `references/design-system.md`. CSS custom properties may be overridden after import. For partial adoption inside a package install, import `tokens.css`, `base.css` and `components.css` (plus optional `signature.css`) in that order, or the layered `index.css`; `base.css` carries the resets, focus-visible rules and layout utilities that `components.css` relies on.

### Skins and themes

| Skin | Root setting | Signature | Light | Dark |
|---|---|---|---|---|
| Focus Indigo (default) | omit `data-fs-skin`, or set `focus` | Dark | Indigo Day | Indigo Night |
| Notion | `data-fs-skin="notion"` | Light | Notion Paper | Notion Ink |
| Grain | `data-fs-skin="grain"` | Light | Grain Mint | Grain Night |
| XDF | `data-fs-skin="xdf"` | Light | XDF Green | XDF Night |

Switch one complete appearance pair on the document root:

```ts
import { setAppearance } from 'focus-study-ui';

setAppearance('notion', 'light'); // Notion Paper
setAppearance('notion', 'dark');  // Notion Ink
setAppearance('grain', 'light');  // Grain Mint
setAppearance('grain', 'dark');   // Grain Night
setAppearance('xdf', 'light');    // XDF Green
setAppearance('xdf', 'dark');     // XDF Night
setAppearance('focus', 'dark');   // Indigo Night (default)
```

Or the raw root attributes: `<html data-fs-skin="notion" data-theme="light">`.

- `data-fs-skin` selects the skin; it is root-scoped in v0.4.
- `data-theme` selects dark/light for any skin. If omitted, each skin's signature theme applies (Focus = dark; Notion, Grain and XDF = light).
- `data-fs-theme="light"` on a wrapper is gated to the Focus skin (root with `data-fs-skin="focus"` or no `data-fs-skin`); it is ignored under Notion, Grain and XDF roots, which must use `data-theme` on the root and their own skin tokens.
- Do not duplicate component CSS per skin or theme. Override semantic tokens only when a project needs a brand variation.
- `references/skins.md` lists the source palettes, mappings and accessible shade derivations for Notion, Grain and XDF.

## New project: choose a skin

A skin is a root-level application setting, not a skill argument. When a user asks for a skin,
apply it by name in the generated app:

- No preference given: keep the default Focus Indigo. With no `data-theme`, this is Indigo Night.
- A skin name only: use that skin's signature theme — Focus Indigo = dark, Notion = light (Notion
  Paper), Grain = light (Grain Mint), XDF = light (XDF Green).
- A named theme: set both attributes — for example `data-fs-skin="grain"` and
  `data-theme="dark"` for Grain Night; `data-fs-skin="notion"` and `data-theme="dark"` for
  Notion Ink; `data-fs-skin="xdf"` and `data-theme="dark"` for XDF Night.

Prefer static root attributes on `<html>` in `index.html` or the SSR root layout so there is no
flash before hydration:

```html
<html lang="en" data-fs-skin="grain" data-theme="light">
```

For a client-only switch, call `setAppearance(skin, theme)` once at startup, then use
`setSkin` / `setTheme` for later controls (`setSkin` changes only the skin and leaves any
explicit theme in place; `setAppearance` is the pair-setter). The getters are SSR-safe and fall
back to the default Focus Indigo appearance without a DOM; setters throw a clear error if
called without a document root. Do not treat the skin as a localStorage-only detail
that leaves the initial markup on Focus Indigo; the default should match the written app.

## Hard rules

1. **Use tokens.** Components must reference `--fs-*` variables, not hardcoded hex values (except palette definitions themselves).
2. **Keep the desk calm.** One primary action per area. Secondary controls are muted or ghost. Do not add loud decorative layers behind content.
3. **Check every skin/mode you use.** Focus Indigo is dark-first; Notion, Grain and XDF are light-first. Check borders, shadows, focus rings and status pills in the eight modes (Indigo Night/Day, Notion Paper/Ink, Grain Mint/Night, XDF Green/Night).
4. **Skins are color patterns, not clones.** Do not import Notion's, Grain's or XDF's layout, type scale, illustration or page recipes as part of the skin; use Focus Study UI geometry and primitives. Grain's accessible action tokens `#007a47`/`#006b3f` are intentional; don't substitute raw `#009959` for white-label text. XDF's orange/yellow swatches are not small-text tokens; use its derived accent/feedback tokens.
5. **Use existing primitives.** Before creating a new class, check `assets/focus-study-ui.css` and the React primitives. Only add a primitive when the same pattern is needed in at least two screens.
6. **Accessibility is part of the primitive.**
   - Buttons and choice rows are real buttons.
   - Icon-only controls use `IconButton` or an explicit `aria-label`.
   - Fields have labels, errors and hints linked with `aria-describedby`.
   - Switches use `role="switch"` and `aria-checked`.
   - Progress exposes `role="progressbar"` and aria values.
   - Feedback that appears dynamically uses `role="status"` or `role="alert"`.
   - Never rely on color alone for selected/correct/wrong states.
   - Preserve the visible focus ring and reduced-motion behavior.
7. **Responsive by default.** Lay out at 390px and 1440px. Use `.fs-grid--2/3/4`, `.fs-container`, and the stack/row helpers rather than nested fixed widths.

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

- Test each skin/mode you use: Focus Indigo Indigo Night/Day, Notion Paper/Ink, Grain Mint/Night, XDF Green/Night.
- Test 390px and 1440px; verify no horizontal overflow.
- Tab through all controls and check the focus ring.
- Check status/error copy is not color-only.
- Check reduced motion: no essential information may depend on animation.
- If the Focus Study UI repo is present, run its `pnpm test`, `pnpm typecheck` and `pnpm build`; use its showcase to compare visual states.
