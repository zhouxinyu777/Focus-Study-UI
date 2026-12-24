# Focus Study UI — Design Specification

**Version:** 0.1.0

**Status:** v1 reference kit for dark/light study products

**Prefix:** `fs`

Focus Study UI is a dark-first, indigo-lit "study desk" design system. It is deliberately
portable: semantic CSS variables carry the look, plain CSS classes implement the interface, and
a small React layer exposes the same primitives with typed props and accessible defaults.

The original reference implementation is the KET Words study interface. This kit extracts its
visual language without carrying over its quiz logic, vocabulary, account system, audio engine
or game-specific Garden effects.

---

## 1. Visual thesis

**A quiet desk under one indigo light.**

- Deep navy surfaces create a calm room.
- A single indigo light source gives primary actions, active states and progress their glow.
- Panels are rounded but not bubbly; borders are translucent and barely there.
- Type is confident and tightly tracked on titles, compact and neutral everywhere else.
- Feedback is warm and immediate without turning the page into a dashboard.
- Motion is short, purposeful and optional.

The light theme keeps the same geometry and rhythm, moving to a warm near-white stage with
violet-tinted shadows and dark slate text.

### Principles

1. **One next thing.** Each study step gets a clear focal action; supporting detail steps back.
2. **Calm depth.** Use radial light, layered surfaces and restrained shadows instead of hard
   contrast or dense chrome.
3. **Quiet feedback.** Success and correction are visible and accessible, never theatrical.
4. **Progress over pressure.** Show movement and state, not streak anxiety.
5. **Tokens, not screenshots.** A new screen should look native by composing primitives and
   semantic tokens, not by copying pixels.

---

## 2. Token architecture

Tokens use the `--fs-` prefix and are defined in `src/styles/tokens.css` (built to
`dist/styles/tokens.css`). `tokens.json` is generated from that file.

- Dark is the default on `:root`.
- Light is an override on `:root[data-theme='light']` or any element with
  `[data-fs-theme='light']`.
- Consumers should override semantic tokens after import rather than rewriting component CSS.
- Component CSS must not introduce a new palette outside token definitions.

### Core colour tokens

| Semantic token | Dark | Light | Use |
|---|---|---|---|
| `--fs-bg` | `#111827` | `#faf9ff` | Page stage |
| `--fs-bg-deep` | `#0c1322` | `#f4f3ff` | Code, deep wells |
| `--fs-panel` | `#1f2937` | `#ffffff` | Dialog and control fills |
| `--fs-panel-soft` | `#182132` | `#f7f6ff` | Secondary surfaces |
| `--fs-panel-raised` | `#232e42` | `#ffffff` | Raised elements, switch thumbs |
| `--fs-line` | `rgba(148,163,184,.12)` | `rgba(55,65,81,.13)` | Borders and separators |
| `--fs-line-strong` | `rgba(148,163,184,.20)` | `rgba(55,65,81,.20)` | Inputs, dashed edges |
| `--fs-line-indigo` | `rgba(129,140,248,.30)` | `rgba(99,102,241,.32)` | Accent borders |
| `--fs-text` | `#e5e7eb` | `#374151` | Body copy |
| `--fs-text-strong` | `#f9fafb` | `#1f2937` | Headings and values |
| `--fs-muted` | `#9ca3af` | `#6b7280` | Supporting copy |
| `--fs-dim` | `#6b7280` | `#8b93a5` | Placeholders, quiet notes |
| `--fs-accent` | `#6366f1` | `#6366f1` | Primary indigo |
| `--fs-accent-2` | `#818cf8` | `#6366f1` | Glow / secondary indigo |
| `--fs-accent-3` | `#a5b4fc` | `#4f46e5` | Accent text and labels |
| `--fs-accent-4` | `#c7d2fe` | `#4338ca` | Highlight text |
| `--fs-accent-deep` | `#312e81` | `#eef2ff` | Deep accent / soft field |
| `--fs-success` | `#34d399` | `#059669` | Correct, on track |
| `--fs-danger` | `#fb7185` | `#e11d48` | Error, destructive |
| `--fs-warning` | `#fbbf24` | `#b45309` | Caution |

Additional semantic tokens cover soft/line status variants, body background, card gradients,
control fills, toolbar glass, accent/brand gradients, shadows and focus rings. Use
`tokens.json` or `src/styles/tokens.css` as the complete list.

### Typography

- UI: system stack — `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `Oxygen`,
  `Ubuntu`, `Cantarell`, `Fira Sans`, `Droid Sans`, `Helvetica Neue`, sans-serif.
- Mono: `ui-monospace`, `SFMono-Regular`, `Menlo`, `Monaco`, `Consolas`, `Liberation Mono`,
  `Courier New`, monospace.
- Scale: `xs` 11px, `sm` 13px, `base` 14.5px, `md` 16px, `lg` 20px, `xl` 24px, plus a
  responsive display size `clamp(2.375rem, 5vw, 4rem)`.
- Titles use tight tracking (`-0.035em` to `-0.06em`) and bold weights. Supporting copy stays
  at `1.55` line height.

### Space, radius, motion

- Spacing: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 64px (`--fs-space-1`…`--fs-space-16`).
- Radii: 6, 8, 10, 14, 18, 20px and pill (`--fs-radius-*`).
- Motion: `160ms` fast, `220ms` medium, `--fs-ease-out` (`cubic-bezier(.2,.8,.2,1)`).
- Shadows: card, floating, toolbar, glow and glow-hover tokens; all theme-aware.
- Focus: `--fs-focus-ring` is a 3px translucent indigo ring, paired with a 2px solid outline.
- Layout: content max `1360px`; responsive boundaries are documented and styled at 920px,
  840px, 720px, 620px and 560px.

---

## 3. Base layer

`base.css` provides:

- A small reset and system font setup.
- The page stage using `--fs-body-bg` (radial indigo atmosphere over the background).
- `.fs-app` as a portable app-stage wrapper.
- `.fs-container`, `.fs-stack`, `.fs-row`, `.fs-grid`, `.fs-grid--2/3/4`.
- `.fs-sr-only`, `.fs-mono`, `.fs-muted`, `.fs-eyebrow`, `.fs-lead`, `.fs-display`.
- Focus-visible outlines and reduced-motion handling.

Import the full kit with `focus-study-ui/styles.css`; import `tokens.css` plus selected
component files if the host project has its own reset.

---

## 4. Primitives

All classes use the `fs-` prefix. React primitives are thin, controlled wrappers around these
classes and add no visual state of their own.

### Button — `.fs-btn`

Variants: `primary`, `muted`, `ghost`, `danger`. Sizes: `sm`, `md`, `lg`. Modifiers:
`block`, `icon`, loading spinner.

- Primary uses the indigo gradient and glow.
- Muted is a solid low-emphasis fill.
- Ghost is glassy with a hairline border.
- Danger uses the soft rose fill with danger text.
- Hover lifts only by 1px; disabled removes motion and opacity.
- Icon-only buttons must carry an accessible name.

React: `<Button variant="ghost">…</Button>`, `<IconButton label="Close">…</IconButton>`.

### Card — `.fs-card`

The default panel is a soft vertical gradient with a hairline border, `18px` radius and a
card shadow. Modifiers: `soft`, `flat`, `interactive`. The interactive modifier adds a
2px lift on hover.

Use `.fs-card__head`, `.fs-card__title`, `.fs-card__meta` and `.fs-card__lead` for the standard
header rhythm.

### Form field — `.fs-field`

Standard anatomy: uppercase micro-label, 44px-min-height input, hint and error. The React
`TextField` links label, hint and error through `aria-describedby`, sets `aria-invalid`, and
renders errors in a live alert region.

### Switch — `.fs-switch`

A 44×26 pill with a 20px thumb. The React `Toggle` uses `role="switch"`, `aria-checked`,
`aria-labelledby` and an optional description. Labels sit beside the switch as a two-line
copy block.

### Segmented control — `.fs-segmented`

A compact glassy group with `aria-pressed` buttons. The React `SegmentedControl` wraps the
group with a label (visible or `.fs-sr-only`) and exposes a generic value type.

### Status pill — `.fs-pill`

Tones: `neutral`, `info`, `success`, `danger`, `warning`. Use for learned/learning states,
review counts and quiet metadata.

### Progress — `.fs-progress`

Accessible `role="progressbar"` with min/max/now/value-text. The track is a pill; the fill is
indigo gradient by default, with `success` and `danger` tones for result states.

### Metric strip — `.fs-metrics`

A shared-surface strip with 4 columns by default, 3-column modifier, hairline separators and
tabular values. Data: `{ label, value }` items.

### Callout — `.fs-callout`

Tone variants: `neutral`, `info`, `success`, `danger`, `warning`. React exposes `heading` and
children; set `role="status"` for announcements or `role="alert"` for errors.

### Empty state — `.fs-empty`

Dashed-border quiet panel with an optional icon, title and one short supporting line.

### Dialog — `.fs-dialog`

Uses the native `<dialog>` element. The React `Dialog` opens with `showModal()` and falls back
to the `open` attribute in environments without modal support. It has `aria-modal`,
`aria-labelledby`, Escape handling, a close button and an actions row. Backdrop styling and
the floating shadow come from tokens.

### Top bar and brand — `.fs-topbar`, `.fs-toolbar`, `.fs-brand`

Brand: a rounded-square indigo mark, white spark and gradient wordmark. Top bar: brand left,
glassy navigation centre, actions right; wraps at 840px. The `Brand` React component accepts
`name` and a custom `mark`.

### Layout helpers

- `.fs-hero` — centred soft landing composition.
- `.fs-section`, `.fs-section-head` — section rhythm.
- `.fs-choice` — answer/choice card with `__letter` and `__text`, plus `selected`, `correct`,
  `wrong` modifiers.
- `.fs-feedback` — inline success/danger feedback card; `--floating` is optional.
- Auth screens compose `Card`, `TextField`, `Button` and the base stack/grid helpers.

---

## 5. Signature patterns

### A focused study question

1. Real vertical space above the prompt.
2. Prompt in strong title type.
3. Answer rows with a compact letter chip and 14px radius.
4. Selected state is indigo-tinted; correct is mint; wrong is rose.
5. Correction feedback stays close and calm.
6. No background pattern competes with the answer rows.

### Auth / welcome card

Use a `Card` with a small brand lockup, one eyebrow, one large title, a single-line lead, two
fields and a full-width primary action. Keep the copy short and the secondary link quiet.

### Progress / review card

A `Card` with a title row, one or two progress bars, a row of status pills and a single callout
for the next decision. Keep metrics scannable; do not introduce a second primary action.

### Empty state

An `EmptyState` with one icon, one title and one line of guidance. Empty is a calm pause, not
an error.

---

## 6. Accessibility

- Use native buttons, inputs and dialog; keep the `fs` React props controlled.
- All interactive controls need visible focus; the default uses the indigo focus ring.
- Icon-only controls require an explicit accessible name (`IconButton.label`).
- Switch roles use `aria-checked`; segmented options use `aria-pressed`.
- Error text is rendered in a live alert region; optional hint/error copy is linked with
  `aria-describedby`.
- Progress exposes `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext`.
- Honor `prefers-reduced-motion`; the base layer removes transforms/animations.
- Do not encode state in colour alone: pair colour with text, an icon or `aria-pressed`.
- Check contrast after changing theme tokens. Text on the primary indigo gradient uses white;
  body text and muted copy should remain at accessible contrast.
- Test at 390px and 1440px with both themes.

---

## 7. Customising and rebranding

Override semantic tokens; do not edit component selectors:

```css
:root {
  --fs-accent: #7c3aed;
  --fs-accent-2: #a78bfa;
  --fs-accent-gradient: linear-gradient(135deg, #8b5cf6, #6d28d9);
  --fs-radius-xl: 20px;
}
```

For a light-only or nested theme, set `data-fs-theme="light"` on a wrapper. Keep the
`--fs-on-accent` contrast and re-check status soft/line tokens when changing hues.

The system intentionally does not include KET-specific product features. If a project needs
the Review Words phase, quiz logic, vocabulary data, audio synthesis, Garden effects or account
API, implement those features separately and use the visual primitives above.

---

## 8. Verification

- `pnpm test` covers the React primitives with Vitest and Testing Library.
- `pnpm typecheck` covers the React surface, the demo and configs.
- `pnpm build` emits the typed React library, a standalone CSS bundle and `tokens.json`, then
  builds the showcase into `site/`.
- The showcase is the visual reference for dark/light, desktop/mobile and interactive states.

This v1 keeps the design system intentionally small. Add new primitives only when the same
pattern is needed in at least two product screens, and add new tokens before adding one-off
colours.


---

_Synced from Focus Study UI v0.1.0 by `pnpm sync:skill`._
