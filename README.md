# Focus Study UI

A dark-first, indigo-lit **study desk design system** for calm learning products.

[GitHub repository](https://github.com/zhouxinyu777/Focus-Study-UI)

**Focus Study UI** extracts the visual language behind the KET Words study interface into a
portable kit: semantic tokens, framework-agnostic CSS primitives, typed React components, a
visual showcase and a self-contained DSH skill.

<p align="center">
  <img src="docs/preview-hero-dark.png" alt="Focus Study UI in dark theme" width="49%" />
  <img src="docs/preview-hero-light.png" alt="Focus Study UI in light theme" width="49%" />
</p>

<p align="center"><sub>Dark default · Light theme · 1440px desktop · responsive to 390px</sub></p>

**Full showcase:** [dark](docs/preview-dark.png) · [light](docs/preview-light.png) ·
[mobile dark](docs/preview-mobile-dark.png) · [mobile light](docs/preview-mobile-light.png).
Run `pnpm dev` for the interactive version.

## What's inside

| Layer | What it gives you |
|---|---|
| **Design spec** | [`spec.md`](spec.md): visual thesis, tokens, components, patterns, accessibility and rebranding rules |
| **Tokens** | [`src/styles/tokens.css`](src/styles/tokens.css) and generated [`tokens.json`](tokens.json); dark default with a full light palette |
| **CSS kit** | `dist/focus-study-ui.css`: tokens + reset/base + primitives + optional signature patterns, with no framework required |
| **React** | Typed primitives exported from `focus-study-ui`: `Brand`, `Button`, `IconButton`, `Card`, `TextField`, `Toggle`, `SegmentedControl`, `StatusPill`, `Progress`, `MetricStrip`, `Callout`, `EmptyState`, `Dialog` |
| **Showcase** | Interactive dark/light reference page with every primitive and study pattern |
| **Skill** | [`skill/focus-study-ui/`](skill/focus-study-ui/): self-contained agent instructions, reference spec, CSS, tokens and React source |

## Preview locally

```bash
pnpm install
pnpm dev
```

`pnpm dev` starts the showcase at Vite's local URL. Use the sun/moon toggle in the top bar to
switch themes.

## Use it in another project

### From this local checkout

```bash
# in Focus-Study-UI
pnpm install
pnpm build

# in the consuming project
pnpm add file:../Focus-Study-UI
```

The package is marked `private: true` so it cannot be published accidentally. Remove that
flag and choose a license when the package is ready for npm.

### React usage

```tsx
import 'focus-study-ui/styles.css';
import { Button, Card, StatusPill } from 'focus-study-ui';

export function StartCard() {
  return (
    <Card>
      <div className="fs-card__head">
        <h2 className="fs-card__title">Your next session</h2>
        <StatusPill tone="info">Focused</StatusPill>
      </div>
      <Button>Start studying</Button>
    </Card>
  );
}
```

`react` is a peer dependency (`>=18.3`). No runtime dependency is added by the package.

### Plain HTML / any framework

Copy `dist/focus-study-ui.css` into the project or reference it from `node_modules`:

```html
<link rel="stylesheet" href="node_modules/focus-study-ui/dist/focus-study-ui.css" />

<button class="fs-btn fs-btn--primary">Start a session</button>
```

Use the `fs-` classes from [`spec.md`](spec.md). For partial adoption, import
`focus-study-ui/tokens.css` and `focus-study-ui/components.css` instead of the full bundle.

### Theme and rebranding

Dark is the default. Set the light theme on the root:

```ts
document.documentElement.dataset.theme = 'light';
```

or scope a light section with `data-fs-theme="light"`:

```html
<section data-fs-theme="light">...</section>
```

Override semantic tokens after import rather than rewriting component CSS:

```css
:root {
  --fs-accent: #7c3aed;
  --fs-accent-gradient: linear-gradient(135deg, #8b5cf6, #6d28d9);
}
```

Keep the `--fs-on-accent` contrast and re-check the soft status backgrounds when changing
hues. The full token list is in [`tokens.json`](tokens.json) and
[`spec.md`](spec.md#2-token-architecture).

## The design in one glance

- **Stage:** deep navy, softly lit by one indigo radial source.
- **Surface:** rounded panels with hairline borders and low, soft shadows.
- **Type:** confident, tightly tracked titles; compact uppercase labels; calm supporting copy.
- **Action:** one indigo primary per area; muted and ghost controls step back.
- **Feedback:** mint success, rose correction, warm yellow caution; never colour-only.
- **Motion:** short fades and one-pixel lifts; reduced-motion support built in.
- **Signature composition:** centred hero → quiet metric strip → generous cards → one clear
  next question.

The kit contains no KET Words vocabulary, quiz engine, account API, audio synthesis or Garden
effects. Those are product features. The optional `.fs-choice`, `.fs-feedback`, `.fs-hero`,
`.fs-section` and `.fs-metrics` classes provide the visual patterns without the logic.

## Package layout

```text
Focus-Study-UI/
  spec.md                  Design specification
  tokens.json              Generated semantic token map
  src/
    styles/                tokens, base, components, signature CSS
    react/                 Typed React primitives + tests
  demo/                    Interactive showcase
  scripts/                 Build, token extraction and skill sync scripts
  docs/                    Showcase preview images
  dist/                    Built React, CSS and token artifacts (generated)
  site/                    Built showcase (generated)
  skill/focus-study-ui/    Portable DSH skill
```

## Design skill

A DSH skill for applying this system is included at
[`skill/focus-study-ui/SKILL.md`](skill/focus-study-ui/SKILL.md).

Use it in another workspace by copying the `focus-study-ui/` folder into the target project's
`.agents/skills/` directory. The skill is self-contained: it includes the reference spec,
standalone CSS, token JSON and React source. Its instructions cover integration, hard rules,
study recipes and an accessibility/theme verification checklist.

The skill is an operating manual for an agent; the **spec and tokens remain the source of
truth**. Run `pnpm sync:skill` after changing the spec, tokens or React source to refresh the
skill assets.

## Development

```bash
pnpm install
pnpm dev          # showcase at Vite's local URL
pnpm test         # React primitive tests (Vitest + Testing Library)
pnpm typecheck    # TypeScript check for components, demo and configs
pnpm build        # library + CSS + tokens.json + site + skill sync
pnpm preview      # serve the built showcase from site/
```

Build artifacts:

- `dist/react/` — typed React ESM modules
- `dist/focus-study-ui.css` — standalone CSS bundle
- `dist/styles/` — individual token/base/component/signature CSS
- `dist/tokens.json` — design-tool token map
- `site/` — built showcase

## Status and scope

Version **0.1.0** is a focused first release: tokens, 13 React primitives, CSS primitives,
signature study patterns, a showcase and a portable skill. The package is intentionally
private and unlicensed until the owner chooses publishing terms.
