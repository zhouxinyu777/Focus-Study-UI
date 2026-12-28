# Focus Study UI — Design Specification

**Version:** 0.4.0

**Status:** v0.4 reference kit with four color skins and eight color modes

**Prefix:** `fs`

Focus Study UI is a study desk design system with four color skins. It is deliberately
portable: semantic CSS variables carry the look, plain CSS classes implement the interface, and
a small React layer exposes the same primitives with typed props and accessible defaults.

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

Version 0.4 ships four color skins:

- **Focus Indigo (default):** Indigo Night (dark) and Indigo Day (light).
- **Notion:** Notion Paper (light) and Notion Ink (dark companion), extracted from the supplied
  *Notion — work with a wink* design reference.
- **Grain:** Grain Mint (light) and Grain Night (dark companion), extracted from the supplied
  *Grain — mint lit workspaces* design reference.
- **XDF:** XDF Green (light) and XDF Night (dark companion), extracted from the supplied XDF
  brand color sheet (*XDF_Color_Pattern.pdf*): standard XDF Green, six green/teal shades and six
  orange/yellow auxiliaries.

A skin only swaps color, surface, shadow and gradient tokens. Type, spacing, radii, motion and
component structure stay identical.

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

| Skin | Root attribute | Signature theme | Light mode | Dark mode |
|---|---|---|---|---|
| **Focus Indigo** | default, or `data-fs-skin="focus"` | Dark | Indigo Day | Indigo Night |
| **Notion** | `data-fs-skin="notion"` | Light | Notion Paper | Notion Ink |
| **Grain** | `data-fs-skin="grain"` | Light | Grain Mint | Grain Night |
| **XDF** | `data-fs-skin="xdf"` | Light | XDF Green | XDF Night |

- Focus Indigo is the default palette on `:root`. `data-theme="light"` on the root selects
  Indigo Day.
- Notion is opt-in on the root with `data-fs-skin="notion"`. Its default is Notion Paper;
  `data-theme="dark"` selects Notion Ink.
- Grain is opt-in on the root with `data-fs-skin="grain"`. Its default is Grain Mint;
  `data-theme="dark"` selects Grain Night.
- XDF is opt-in on the root with `data-fs-skin="xdf"`. Its default is XDF Green;
  `data-theme="dark"` selects XDF Night.
- `data-fs-theme="light"` on a wrapper is gated to the Focus skin only: it matches when the root
  has `data-fs-skin="focus"` or omits `data-fs-skin`. Under Notion, Grain and XDF roots the
  wrapper selector does not match, so Focus Indigo tokens never leak into those skins. For
  Notion, Grain and XDF, set `data-theme` on the root or scope a section with the active skin's
  tokens.
- Consumers should override semantic tokens after import rather than rewriting component CSS.
- Component CSS must not introduce a new palette outside token definitions.

```ts
// one call from the typed React surface
setAppearance('notion', 'light');
setAppearance('grain', 'light');
setAppearance('xdf', 'light');

// or the equivalent root attributes
document.documentElement.dataset.fsSkin = 'notion';
document.documentElement.dataset.theme = 'light';
```

`tokens.json` keeps the original `themes.dark` / `themes.light` Focus Indigo data and adds
`skins.<skin>.themes.<mode>.tokens` as complete resolved maps. `skins.notion.sourcePalette`,
`skins.grain.sourcePalette` and `skins.xdf.sourcePalette` record the extracted source colors.
The full extractions and mappings live in
[`skins.md`](skins.md).

### Focus Indigo core colour tokens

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

### Notion core colour mapping

| Semantic token | Notion Paper | Notion Ink | Use |
|---|---|---|---|
| `--fs-bg` | `#ffffff` | `#0d0d0d` | Page stage |
| `--fs-bg-deep` | `#f6f5f4` | `#000000` | Code, deep wells |
| `--fs-panel` | `#ffffff` | `#1a1a1a` | Dialog and control fills |
| `--fs-panel-soft` | `#f6f5f4` | `#141414` | Secondary surfaces |
| `--fs-line` | `#e6e6e6` | `rgba(255,255,255,.12)` | Borders and separators |
| `--fs-text` | `#1a1a1a` | `#f9f9f8` | Body copy |
| `--fs-text-strong` | `#0d0d0d` | `#ffffff` | Headings and values |
| `--fs-muted` | `#6e6e6e` | `#b3b3b3` | Supporting copy |
| `--fs-accent` | `#0075de` | `#0075de` | Primary action blue |
| `--fs-accent-2` | `#0075de` | `#097fe8` | Secondary accent / glow |
| `--fs-accent-3` | `#005bab` | `#e6f3fe` | Accent text and labels |
| `--fs-accent-deep` | `#eadbfa` | `#005bab` | Soft accent field / deep action |
| `--fs-success` | `#007c78` | `#03c1ba` | Correct, on track |
| `--fs-danger` | `#cf2b14` | `#f64932` | Error, destructive |
| `--fs-warning` | `#8c5b00` | `#ffb110` | Caution |
| `--fs-info-soft` | `#e6f3fe` | `rgba(0,117,222,.2)` | Info surfaces and secondary action fill |

Notion Paper's success/danger/warning text shades are slightly darkened from the source pastel
accents for AA contrast; raw source values, lavender, portrait/tile accents and the accessible
derivation notes are in [`skins.md`](skins.md). The token map also exposes the final
values for both modes under `skins.notion`.

### Grain core colour mapping

| Semantic token | Grain Mint | Grain Night | Use |
|---|---|---|---|
| `--fs-bg` | `#fafafa` | `#0a0a0a` | Page stage |
| `--fs-bg-deep` | `#f0f0f0` | `#000000` | Code, deep wells |
| `--fs-panel` | `#ffffff` | `#141414` | Dialog and control fills |
| `--fs-panel-soft` | `#f2f9f6` | `#101010` | Secondary surfaces |
| `--fs-line` | `#f0f0f0` | `rgba(255,255,255,.12)` | Borders and separators |
| `--fs-text` | `#313232` | `#f0f0f0` | Body copy |
| `--fs-text-strong` | `#0a0a0a` | `#ffffff` | Headings and values |
| `--fs-muted` | `#545454` | `#949494` | Supporting copy |
| `--fs-accent` | `#007a47` | `#00b96c` | Primary action green (Mint uses the AA derived shade) |
| `--fs-accent-2` | `#00b96c` | `#00b96c` | Bright green accent |
| `--fs-accent-3` | `#006b3f` | `#ddfbef` | Accent text and labels |
| `--fs-accent-deep` | `#ddfbef` | `#0f3d2a` | Mint soft accent field |
| `--fs-success` | `#007a47` | `#00b96c` | Correct, on track |
| `--fs-danger` | `#b42318` | `#ff806e` | Error, destructive (derived) |
| `--fs-warning` | `#8a5a00` | `#ffc857` | Caution (derived) |
| `--fs-info-soft` | `#eef7fb` | `rgba(201,226,245,.12)` | Ice-blue info surfaces |

Grain's action green `#009959` is slightly darkened to `#007a47` for the Mint action token so
white labels reach AA contrast; the bright green `#00b96c`, mint and ice edge are preserved.
Grain does not define error/warning colors, so those semantic roles are derived. See
[`skins.md`](skins.md) for the full source palette table.

### XDF core colour mapping

| Semantic token | XDF Green | XDF Night | Use |
|---|---|---|---|
| `--fs-bg` | `#ffffff` | `#04201c` | Page stage |
| `--fs-bg-deep` | `#f1f7f5` | `#001310` | Code, deep wells |
| `--fs-panel` | `#ffffff` | `#082b27` | Dialog and control fills |
| `--fs-panel-soft` | `#f4f9f8` | `#06231f` | Secondary surfaces |
| `--fs-line` | `#dfeae7` | `rgba(164,224,213,.14)` | Borders and separators |
| `--fs-text` | `#17332f` | `#eaf7f4` | Body copy |
| `--fs-text-strong` | `#0a2421` | `#ffffff` | Headings and values |
| `--fs-muted` | `#5b706c` | `#a8c4bf` | Supporting copy |
| `--fs-accent` | `#00695f` | `#35b597` | Primary action (XDF Green; aqua in Night) |
| `--fs-accent-2` | `#f39800` | `#f6ab00` | Warm orange accent and hero dot |
| `--fs-accent-3` | `#005e5a` | `#a8e0d2` | Accent text and labels |
| `--fs-accent-deep` | `#e2f3f0` | `#005256` | Soft/deep accent field |
| `--fs-success` | `#007572` | `#35b597` | Correct, on track |
| `--fs-danger` | `#b23a00` | `#ff9a6c` | Error, destructive (derived) |
| `--fs-warning` | `#8a5b00` | `#ffb34d` | Caution (derived) |
| `--fs-info-soft` | `#e8f5f3` | `rgba(0,147,128,.18)` | Info surfaces |

XDF's standard green `#00695F` and its green/teal and orange/yellow spectrum come directly from
the color sheet. The sheet has no error/warning or full neutral set, so those roles are derived
for the skin while XDF Green remains the white-label primary action. XDF Night uses aqua
`#35B597` with dark pine labels. See [`skins.md`](skins.md) for the complete source
palette and mapping.

### Skin-sensitive extension tokens

0.2 added `--fs-accent-border`, `--fs-accent-gradient-hover`, `--fs-shadow-card-hover`,
`--fs-progress-glow`, `--fs-progress-success-glow`, `--fs-progress-danger-glow` and
`--fs-hero-dot-glow`. These remove hard-coded indigo colors from the component layer so the
Notion, Grain and XDF skins can use their own action fills, shadows and glows instead.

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
- Layout: content max `1360px`; responsive boundaries are documented and styled at 960px,
  920px, 720px, 620px and 560px.

---

## 3. Base layer

`base.css` provides:

- A small intentional application-level reset: `box-sizing: border-box`, `font: inherit` on
  form controls, and base link/button/heading/paragraph resets that the primitives rely on.
- System font setup and the page stage using `--fs-body-bg` (radial indigo atmosphere over the
  background).
- `.fs-app` as a portable app-stage wrapper.
- `.fs-container`, `.fs-stack`, `.fs-row`, `.fs-grid`, `.fs-grid--2/3/4`.
- `.fs-sr-only`, `.fs-mono`, `.fs-muted`, `.fs-eyebrow`, `.fs-lead`, `.fs-display`.
- Focus-visible outlines and reduced-motion handling.

`base.css` intentionally does not size the host mount node (`#root`); the demo keeps its own
`#root { min-height: 100vh }` rule in `demo/demo.css`.

Import the full kit with `focus-study-ui/styles.css` (or use `focus-study-ui/index.css`, which
layers all four files through `@import`). For partial adoption import, in order,
`focus-study-ui/tokens.css`, `focus-study-ui/base.css` and `focus-study-ui/components.css`,
plus `focus-study-ui/signature.css` when the optional study patterns are wanted. `tokens.css` +
`base.css` + `components.css` is the minimum working subset because `components.css` depends on
the base resets and focus-visible rules.

---

## 4. Primitives

All classes use the `fs-` prefix. React primitives are thin, controlled wrappers around these
classes and add no visual state of their own.

### Button — `.fs-btn`

Variants: `primary`, `muted`, `ghost`, `danger`. Sizes: `sm`, `md`, `lg`. Modifiers:
`block`, `icon`, loading spinner.

- Primary uses the active skin's accent gradient and glow. Focus Indigo uses an indigo gradient
  with glow; Notion uses flat action blue; Grain uses action green with a restrained green glow;
  XDF Green uses XDF Green-to-teal with a green glow, and XDF Night uses aqua with dark pine
  labels (`--fs-on-accent: #04201c`).
- Muted is a solid low-emphasis fill.
- Ghost is glassy with a hairline border.
- Danger uses the soft rose fill with danger text.
- Hover lifts only by 1px; disabled removes motion and opacity.
- Icon-only buttons must carry an accessible name and honor the same `sm` (30px), `md`
  (38px, default) and `lg` (46px) sizes through `.fs-btn--icon.fs-btn--sm` /
  `.fs-btn--icon.fs-btn--lg`.

React: `<Button variant="ghost">…</Button>`, `<IconButton label="Close">…</IconButton>`.
`Button` and `IconButton` compute `disabled`, `aria-busy`, `aria-label` and class names after
spreading `...rest`, so loading and accessibility state cannot be overridden by callers.

### Card — `.fs-card`

The default panel uses the active skin's surface and shadow: Focus Indigo uses a soft vertical
gradient with glow; Notion uses `#f9f9f8` paper panels with four-layer paper elevation (Paper)
or ink gradient panels (Ink); Grain uses white panels with quiet tile lift and contact shadow
(Mint) or ink panels (Night); XDF uses white panels with green-tinted lift (Green) or pine
gradient panels (Night). Modifiers: `soft`, `flat`, `interactive`. The interactive modifier
adds a 2px lift on hover and is visual only — it does not add keyboard focusability, button
semantics or click handling. For clickable cards render `Card` (or the underlying markup) with
`as="a"` / `as="button"` and pass the appropriate `href` / `type`, or wrap the card content in
a real link/button; never attach click handlers to a non-interactive `<div>`/`<article>`.

Use `.fs-card__head`, `.fs-card__title`, `.fs-card__meta` and `.fs-card__lead` for the standard
header rhythm.

### Form field — `.fs-field`

Standard anatomy: uppercase micro-label, 44px-min-height input, hint and error. The React
`TextField` links label, hint and error through `aria-describedby`, sets `aria-invalid`, and
renders errors in a live alert region.

### Switch — `.fs-switch`

A 44×26 pill with a 20px thumb. The React `Toggle` uses `role="switch"`, `aria-checked`,
`aria-labelledby` and an optional description. Labels sit beside the switch as a two-line
copy block, and the visible label text is a real `<label>` tied to the switch button, so
clicking the label toggles the control (when not disabled) while the accessible name stays
the label text only.

### Segmented control — `.fs-segmented`

A compact glassy group with `aria-pressed` buttons. The React `SegmentedControl` wraps the
group with a label (visible or `.fs-sr-only`) and exposes a generic value type.

### Status pill — `.fs-pill`

Tones: `neutral`, `info`, `success`, `danger`, `warning`. Use for learned/learning states,
review counts and quiet metadata.

### Progress — `.fs-progress`

Accessible `role="progressbar"` with min/max/now/value-text. The track is a pill; the fill uses
the skin's accent, with `success` and `danger` tones for result states.

The fill's width is driven by the public CSS custom property `--fs-progress-value` (default
`0%`): set it inline or in CSS for CSS-only usage, for example
`<span class="fs-progress__fill" style="--fs-progress-value: 42%"></span>`. The React `Progress`
clamps its value and sets that custom property (not an inline `width`), so host overrides of
`--fs-progress-value` and the component share one styling hook.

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
to the `open` attribute in environments without modal support. Native modal semantics supply
the dialog role and modality, so no redundant `role="dialog"` or `aria-modal="true"` is added;
the element keeps `aria-labelledby` for its title, links `lead` through `aria-describedby`
when present, and forwards a ref to the underlying `HTMLDialogElement`. Escape, a click on the
dialog element itself (the backdrop) and the close button only dismiss when `dismissible`
(default `true`); `dismissible={false}` blocks all three and hides the close button. A native
`close` event (including Escape) keeps controlled `open` state in sync. A close button and an
actions row complete the layout. Backdrop styling and the floating shadow come from tokens.

### Top bar and brand — `.fs-topbar`, `.fs-toolbar`, `.fs-brand`

Brand: a rounded-square accent mark, white spark and gradient wordmark. Top bar: brand left,
glassy navigation centre, actions right; wraps at 960px. The `Brand` React component accepts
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
- All interactive controls need visible focus; the default uses the active skin's focus ring.
- Icon-only controls require an explicit accessible name (`IconButton.label`).
- Switch roles use `aria-checked`; segmented options use `aria-pressed`.
- Error text is rendered in a live alert region; optional hint/error copy is linked with
  `aria-describedby`.
- Progress exposes `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext`.
- Honor `prefers-reduced-motion`; the base layer removes transforms/animations.
- Do not encode state in colour alone: pair colour with text, an icon or `aria-pressed`.
- Check contrast after changing skin or theme tokens. Primary fills use `--fs-on-accent` (white
  in Focus Indigo, Notion, Grain Mint and XDF Green; ink in Grain Night and XDF Night); body text
  and muted copy should remain at accessible contrast.
- Test at 390px and 1440px in all eight color modes (Focus Night/Day, Notion Paper/Ink, Grain
  Mint/Night, XDF Green/Night).

---

## 7. Customising and rebranding

Switch skins with the root attributes or `setAppearance`; override semantic tokens after import
rather than editing component selectors:

```css
:root {
  --fs-accent: #7c3aed;
  --fs-accent-2: #a78bfa;
  --fs-accent-gradient: linear-gradient(135deg, #8b5cf6, #6d28d9);
  --fs-radius-xl: 20px;
}

:root[data-fs-skin='notion'] {
  --fs-accent: #0b73d9;
}
```

A fifth skin is a new block that supplies the same semantic color contract:

```css
:root[data-fs-skin='ocean'] {
  color-scheme: light;
  --fs-bg: #f4fbff;
  --fs-panel: #ffffff;
  --fs-text: #102a38;
  --fs-accent: #0077a8;
  /* define the rest of the semantic color tokens here */
}
```

Keep the `--fs-on-accent` contrast and re-check status soft/line tokens when changing hues.
For a scoped light section on the Focus skin (or a root without `data-fs-skin`),
`data-fs-theme="light"` still works; it is gated to Focus and ignored under Notion, Grain and
XDF, which use the root `data-theme` attribute and their own skin tokens. Skin helpers are
SSR-safe for reads (`getSkin`, `getTheme`, `getSkinDefinition`, `isSkinId` fall back to the
default Focus appearance without a DOM); `setSkin`, `setTheme` and `setAppearance` throw a
clear error if called without a document root. `setSkin` is skin-only; use `setAppearance` when
a skin and its preferred theme should change together.

`tokens.css` is ordered intentionally: `:root` defaults, then the Focus light block, then the
Notion/Grain/XDF blocks, with each skin's `data-theme='dark'` block after its light base so
dark overrides win. Do not reorder these blocks without re-running the token tests and
`scripts/build-css.mjs`.

---

## 8. Verification

- `pnpm test` covers the React primitives, Dialog/Toggle/Progress/TextField/Button behaviors,
  skin helpers and token/skin/asset drift checks with Vitest and Testing Library.
- `pnpm typecheck` covers the React surface, the demo and configs.
- `pnpm build` emits the typed NodeNext-compatible React library, a standalone CSS bundle and
  `tokens.json`, then builds the showcase into `site/` and syncs the skill assets.
- `node scripts/build-css.mjs --check` and `node scripts/sync-skill.mjs --check` verify that
  `tokens.json` and `skill/focus-study-ui/` match their sources without modifying files; CI
  runs `git diff --exit-code` after the build.
- The showcase is the visual reference for all four skins, all eight color modes, desktop/mobile
  layouts and interactive states.

This release keeps the design system intentionally small. Add new primitives only when the same
pattern is needed in at least two product screens, and add new tokens before adding one-off
colours.


---

_Synced from Focus Study UI v0.4.0 by `pnpm sync:skill`._
