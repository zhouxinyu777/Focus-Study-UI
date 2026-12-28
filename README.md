# Focus Study UI

A **four-skin study desk design system** for calm learning products.

[GitHub repository](https://github.com/zhouxinyu777/Focus-Study-UI)

**Focus Study UI** is a visual language portable kit: semantic tokens, framework-agnostic CSS primitives, typed React components, a
visual showcase and a self-contained DSH skill. Version 0.4 ships four color skins — **Focus Indigo**, **Notion**, **Grain** and **XDF** — each with a light and a dark mode.

<p align="center">
  <img src="docs/preview-hero-focus-night.png" alt="Focus Indigo — Indigo Night" width="49%" />
  <img src="docs/preview-hero-focus-day.png" alt="Focus Indigo — Indigo Day" width="49%" />
</p>

<p align="center">
  <img src="docs/preview-hero-notion-paper.png" alt="Notion — Notion Paper" width="49%" />
  <img src="docs/preview-hero-notion-ink.png" alt="Notion — Notion Ink" width="49%" />
</p>

<p align="center">
  <img src="docs/preview-hero-grain-mint.png" alt="Grain — Grain Mint" width="49%" />
  <img src="docs/preview-hero-grain-night.png" alt="Grain — Grain Night" width="49%" />
</p>

<p align="center">
  <img src="docs/preview-hero-xdf-green.png" alt="XDF — XDF Green" width="49%" />
  <img src="docs/preview-hero-xdf-night.png" alt="XDF — XDF Night" width="49%" />
</p>

<p align="center"><sub>Focus Indigo · Indigo Night / Indigo Day · Notion · Notion Paper / Notion Ink · Grain · Grain Mint / Grain Night · XDF · XDF Green / XDF Night · 1440px desktop · responsive to 390px</sub></p>

**Full showcase:** [Focus night](docs/preview-focus-night.png) · [Focus day](docs/preview-focus-day.png) ·
[Notion Paper](docs/preview-notion-paper.png) · [Notion Ink](docs/preview-notion-ink.png) ·
[Grain Mint](docs/preview-grain-mint.png) · [Grain Night](docs/preview-grain-night.png) ·
[XDF Green](docs/preview-xdf-green.png) · [XDF Night](docs/preview-xdf-night.png).

**Mobile:** [Focus night](docs/preview-mobile-focus-night.png) · [Focus day](docs/preview-mobile-focus-day.png) ·
[Notion Paper](docs/preview-mobile-notion-paper.png) · [Notion Ink](docs/preview-mobile-notion-ink.png) ·
[Grain Mint](docs/preview-mobile-grain-mint.png) · [Grain Night](docs/preview-mobile-grain-night.png) ·
[XDF Green](docs/preview-mobile-xdf-green.png) · [XDF Night](docs/preview-mobile-xdf-night.png).
Run `pnpm dev` for the interactive version and switch skins from the top bar.

## What's inside

| Layer | What it gives you |
|---|---|
| **Design spec** | [`spec.md`](spec.md): visual thesis, tokens, components, patterns, accessibility and rebranding rules |
| **Skin palette** | [`docs/skins.md`](docs/skins.md): the Focus Indigo / Notion / Grain / XDF skin system, all extracted source palettes and accessible mappings |
| **Tokens** | [`src/styles/tokens.css`](src/styles/tokens.css) and generated [`tokens.json`](tokens.json); four skins, eight resolved color modes and the legacy Focus map |
| **CSS kit** | `dist/focus-study-ui.css`: tokens + reset/base + primitives + optional signature patterns, with no framework required |
| **React** | Typed components exported from `focus-study-ui`: `Brand`, `BrandMark`, `Button`, `IconButton`, `Card`, `TextField`, `Toggle`, `SegmentedControl`, `StatusPill`, `Progress`, `MetricStrip`, `Callout`, `EmptyState`, `Dialog` plus skin helpers `SKINS`, `SKIN_IDS`, `APPEARANCE_THEMES`, `DEFAULT_SKIN`, `isSkinId`, `setAppearance`, `setSkin`, `setTheme`, `getSkin`, `getTheme`, `getSkinDefinition` |
| **Showcase** | Interactive skin + theme reference page with every primitive and study pattern |
| **Skill** | [`skill/focus-study-ui/`](skill/focus-study-ui/): self-contained agent instructions, reference spec, CSS, tokens and React source |

## Preview locally

```bash
pnpm install
pnpm dev
```

`pnpm dev` starts the showcase at Vite's local URL. Use the **Focus / Notion / Grain / XDF** control and the
sun/moon toggle in the top bar, or the Skins section, to switch the color pattern and mode.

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

Use the `fs-` classes from [`spec.md`](spec.md). For partial adoption, import the three layers
in order: `focus-study-ui/tokens.css`, `focus-study-ui/base.css` and
`focus-study-ui/components.css` (add `focus-study-ui/signature.css` for the optional study
patterns). `focus-study-ui/index.css` is a single layered entry that `@import`s all four.
`base.css` carries the intentional application-level resets (`box-sizing`, `font: inherit`,
focus-visible outlines, reduced motion, link/button/heading resets) and the `.fs-*` layout and
utility classes; it does not set `#root` sizing, so the host app owns its mount container.

### Skins, themes and rebranding

Four skins ship by default:

| Skin | Root setting | Signature theme | Light mode | Dark mode |
|---|---|---|---|---|
| **Focus Indigo** | default, or `data-fs-skin="focus"` | Dark | Indigo Day | Indigo Night |
| **Notion** | `data-fs-skin="notion"` | Light | Notion Paper | Notion Ink |
| **Grain** | `data-fs-skin="grain"` | Light | Grain Mint | Grain Night |
| **XDF** | `data-fs-skin="xdf"` | Light | XDF Green | XDF Night |

Switch both attributes with the typed helper:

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

Or set the root attributes directly:

```html
<html data-fs-skin="notion" data-theme="light">...</html>
```

`data-theme` controls dark/light for every skin. If it is omitted, the skin's signature theme
applies: Focus Indigo is dark; Notion, Grain and XDF are light. `data-fs-theme="light"` on a
wrapper is only honored on the Focus skin (or a root without `data-fs-skin`), for scoping a
light section inside Focus Indigo; it is ignored under Notion, Grain and XDF roots, where light
sections should use `data-theme` and the other skin tokens. For Notion, Grain and XDF, set
`data-theme` on the root.

The exported `SKINS`, `SKIN_IDS`, `APPEARANCE_THEMES`, `DEFAULT_SKIN`, `isSkinId`, `setSkin`,
`setTheme`, `setAppearance`, `getSkin`, `getTheme` and `getSkinDefinition` helpers support
building your own switcher. `setAppearance(skin, theme)` is the pair-setter for complete
appearances; `setSkin` changes only the skin (leaving any explicit theme in place) and
`setTheme` changes only the theme. The getters are SSR-safe and fall back to the default Focus
Indigo appearance when no DOM root exists; setters throw a clear error if called without a DOM.
See
[`docs/skins.md`](docs/skins.md) for the Notion, Grain and XDF source palettes, accessible
derivations and complete token mappings.

Override semantic tokens after import rather than rewriting component CSS:

```css
:root {
  --fs-accent: #7c3aed;
  --fs-accent-gradient: linear-gradient(135deg, #8b5cf6, #6d28d9);
}

:root[data-fs-skin='notion'] {
  --fs-accent: #0b73d9;
}

:root[data-fs-skin='grain'] {
  --fs-accent: #006b3f;
}

:root[data-fs-skin='xdf'] {
  --fs-accent: #00695f;
}
```

Keep the `--fs-on-accent` contrast and re-check the soft status backgrounds when changing
hues. The full token list is in [`tokens.json`](tokens.json) and
[`spec.md`](spec.md#2-token-architecture).

## The design in one glance

- **Stage:** Focus Indigo uses deep navy lit by one indigo radial source; Notion uses white paper or ink black with an ultramarine glow; Grain uses milk-white with mint/ice pools or graphite black with a mint glow; XDF uses white with green/teal and warm yellow pools or deep pine with green and orange glows.
- **Surface:** rounded panels with hairline borders and soft shadows: indigo glow in Focus, four-layer paper elevation in Notion, quiet tile lift in Grain Mint (ink panels in Grain Night), and green-tinted lift in XDF Green (pine gradient panels in XDF Night).
- **Type:** confident, tightly tracked titles; compact uppercase labels; calm supporting copy.
- **Action:** one primary per area — indigo gradient in Focus Indigo; flat action blue `#0075de` in Notion; action green `#007a47` in Grain Mint and bright green `#00b96c` with ink labels in Grain Night; XDF Green `#00695f` with a teal gradient in XDF Green and bright aqua `#35b597` with dark pine labels in XDF Night.
- **Feedback:** mint / rose / yellow in Focus Indigo; teal / red / golden yellow in Notion; green / derived red / derived amber in Grain; teal / derived rust / derived amber in XDF; never colour-only.
- **Motion:** short fades and one-pixel lifts; reduced-motion support built in.
- **Signature composition:** centred hero → quiet metric strip → generous cards → one clear
  next question.

## Package layout

```text
Focus-Study-UI/
  spec.md                  Design specification
  docs/skins.md            Skin system and all source palette extractions
  tokens.json              Generated semantic token map
  src/
    styles/                tokens, base, components, signature CSS
    react/                 Typed React primitives, skin helpers + tests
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
the skin reference, standalone CSS, token JSON and React source. Its instructions cover
integration, skins/themes, hard rules, study recipes and an accessibility/theme verification
checklist.

The skill is an operating manual for an agent; the **spec and tokens remain the source of
truth**. Run `pnpm sync:skill` after changing the spec, tokens or React source to refresh the
skill assets.

### Specify a skin in a new project with the skill

A skin is not a skill argument or a hidden config flag: it is a **root-level application
setting**. The skill reads that setting and applies the matching token contract.

1. Copy the skill into the new project:

   ```text
   Focus-Study-UI/skill/focus-study-ui/
     → <new-project>/.agents/skills/focus-study-ui/
   ```

   Start the workspace session in the new project so DSH picks up the local skill.

2. Install the package (see [From this local checkout](#from-this-local-checkout)) and import
   `focus-study-ui/styles.css` once. Alternatively, copy the skill's
   `assets/focus-study-ui.css` for CSS-only use or its `assets/react/` when you cannot install
   the package.

3. Set the project default on the root element in `index.html` or the SSR root layout:

   ```html
   <!-- XDF Green -->
   <html lang="en" data-fs-skin="xdf" data-theme="light">

   <!-- Grain Mint -->
   <html lang="en" data-fs-skin="grain" data-theme="light">

   <!-- Notion Ink -->
   <html lang="en" data-fs-skin="notion" data-theme="dark">

   <!-- Focus Indigo, dark (default skin when the attribute is omitted) -->
   <html lang="en">
   ```

   For a client-only switch, call the helper instead:

   ```ts
   import { setAppearance } from 'focus-study-ui';

   setAppearance('grain', 'light'); // Grain Mint
   ```

   Use `data-fs-skin` for the skin and `data-theme` for light/dark. Put both on the same root
   element. Notion, Grain and XDF have light signature themes; their dark companions are
   `data-theme="dark"`.

4. Tell the agent which skin to build with, for example:

   > Use the focus-study-ui skill. Build this project with the Grain skin, Grain Mint light
   > mode. Set the root attributes accordingly and use the semantic tokens and primitives; do
   > not use raw reference colors.

   Or:

   > Use the focus-study-ui skill with the Notion skin. Default to Notion Paper and expose a
   > light/dark switch using `setAppearance`.

   Or:

   > Use the focus-study-ui skill with the XDF skin. Default to XDF Green; use XDF's orange and
   > yellow swatches only through semantic accent/feedback tokens, not raw text colors.

   The skill will read the full skin guide in its `references/skins.md` (the repository copy is
   [`docs/skins.md`](docs/skins.md)) and apply the named skin. The built-in IDs are `focus`,
   `notion`, `grain` and `xdf`.

## Development

```bash
pnpm install
pnpm dev          # showcase at Vite's local URL
pnpm test         # React primitive, token/skin and generated-asset drift tests (Vitest)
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

Version **0.4.0** ships a four-skin color system: 4 skins, 8 resolved color modes, 101 base
tokens, 14 React component exports (13 primitives plus `BrandMark`), CSS primitives, signature
study patterns, a showcase and a portable skill. The package is intentionally private and unlicensed until the owner chooses publishing
terms.

## Personal-use declaration

This project was created solely for personal self-learning and non-commercial educational use. **It is not intended for commercial use, sale, advertising, or monetization**, and no commercial purpose is intended.
