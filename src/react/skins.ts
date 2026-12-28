export const SKIN_IDS = ['focus', 'notion', 'grain', 'xdf'] as const;
export type SkinId = (typeof SKIN_IDS)[number];

export const APPEARANCE_THEMES = ['dark', 'light'] as const;
export type AppearanceTheme = (typeof APPEARANCE_THEMES)[number];

export interface SkinDefinition {
  id: SkinId;
  label: string;
  description: string;
  defaultTheme: AppearanceTheme;
  themes: Record<AppearanceTheme, string>;
}

export const DEFAULT_SKIN: SkinId = 'focus';

export const SKINS: readonly SkinDefinition[] = [
  {
    id: 'focus',
    label: 'Focus Indigo',
    description:
      'The original dark-first indigo study desk: deep navy surfaces, indigo glow and quiet rounded depth.',
    defaultTheme: 'dark',
    themes: { dark: 'Indigo Night', light: 'Indigo Day' },
  },
  {
    id: 'notion',
    label: 'Notion',
    description:
      'A paper-bright color skin extracted from the Notion design reference: white and warm-gray fields, ink type, action blue and pastel accents.',
    defaultTheme: 'light',
    themes: { dark: 'Notion Ink', light: 'Notion Paper' },
  },
  {
    id: 'grain',
    label: 'Grain',
    description:
      'A mint-lit color skin extracted from the Grain design reference: milk-white and graphite grounds, action green, mint and cool ice-blue washes.',
    defaultTheme: 'light',
    themes: { dark: 'Grain Night', light: 'Grain Mint' },
  },
  {
    id: 'xdf',
    label: 'XDF',
    description:
      'A brand color skin extracted from the XDF color-pattern sheet: standard XDF Green #00695F, six green/teal shades and six warm orange/yellow shades.',
    defaultTheme: 'light',
    themes: { dark: 'XDF Night', light: 'XDF Green' },
  },
];

export function isSkinId(value: string | null | undefined): value is SkinId {
  return typeof value === 'string' && (SKIN_IDS as readonly string[]).includes(value);
}

export function getSkinDefinition(skin: SkinId): SkinDefinition {
  return SKINS.find((item) => item.id === skin) ?? SKINS[0];
}

function defaultRoot(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  return document.documentElement ?? null;
}

/** Resolve the element to read from, returning `null` when no DOM is available (e.g. SSR). */
function resolveRoot(root?: HTMLElement | null): HTMLElement | null {
  return root ?? defaultRoot();
}

function requireRoot(root: HTMLElement | null | undefined, operation: string): HTMLElement {
  const element = resolveRoot(root);
  if (!element) {
    throw new Error(
      `[focus-study-ui] ${operation} requires a DOM root element; call it in the browser or pass one explicitly.`,
    );
  }
  return element;
}

/** Read the active skin from an element (the document root by default). SSR-safe: returns the default skin without a DOM. */
export function getSkin(root?: HTMLElement | null): SkinId {
  const value = resolveRoot(root)?.dataset.fsSkin;
  return isSkinId(value) ? value : DEFAULT_SKIN;
}

/**
 * Read the active theme; falls back to the skin's signature theme when no theme is set.
 * SSR-safe: returns the default skin's signature theme without a DOM.
 */
export function getTheme(root?: HTMLElement | null): AppearanceTheme {
  const element = resolveRoot(root);
  const value = element?.dataset.theme;
  if (value === 'dark' || value === 'light') return value;
  return getSkinDefinition(getSkin(element)).defaultTheme;
}

/**
 * Set only the skin attribute; the current theme attribute is left untouched.
 * Pair with `setTheme` when you want a specific skin/theme pair, or use `setAppearance`.
 */
export function setSkin(skin: SkinId, root?: HTMLElement | null): void {
  requireRoot(root, 'setSkin').dataset.fsSkin = skin;
}

/** Set only the theme attribute (`dark` or `light`). */
export function setTheme(theme: AppearanceTheme, root?: HTMLElement | null): void {
  requireRoot(root, 'setTheme').dataset.theme = theme;
}

/** Set a skin and its theme together: the common way to switch a whole app's appearance. */
export function setAppearance(
  skin: SkinId,
  theme: AppearanceTheme,
  root?: HTMLElement | null,
): void {
  const element = requireRoot(root, 'setAppearance');
  setSkin(skin, element);
  setTheme(theme, element);
}
