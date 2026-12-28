import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const LAYERED_FILES = ['tokens.css', 'base.css', 'components.css', 'signature.css'];

const BANNER_URL = 'https://github.com/zhouxinyu777/Focus-Study-UI';

function normalizeSelector(raw) {
  return raw.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ').trim();
}

/** Parse top-level CSS rule blocks, ignoring leading comments and whitespace. */
export function parseTopLevelBlocks(source, label = 'CSS source') {
  const blocks = [];
  let i = 0;
  while (i < source.length) {
    while (i < source.length && /\s/.test(source[i])) i += 1;
    if (i >= source.length) break;
    if (source.startsWith('/*', i)) {
      const end = source.indexOf('*/', i + 2);
      if (end === -1) throw new Error(`[focus-study-ui] Unterminated CSS comment in ${label}.`);
      i = end + 2;
      continue;
    }
    const open = source.indexOf('{', i);
    if (open === -1) {
      const rest = source.slice(i).trim();
      if (rest) {
        throw new Error(
          `[focus-study-ui] Unexpected trailing content in ${label}: ${rest.slice(0, 60)}`,
        );
      }
      break;
    }
    const selector = normalizeSelector(source.slice(i, open));
    let depth = 0;
    let close = -1;
    for (let j = open; j < source.length; j += 1) {
      if (source[j] === '{') depth += 1;
      else if (source[j] === '}') {
        depth -= 1;
        if (depth === 0) {
          close = j;
          break;
        }
      }
    }
    if (close === -1) {
      throw new Error(`[focus-study-ui] Unterminated CSS block for selector "${selector}" in ${label}.`);
    }
    blocks.push({ selector, body: source.slice(open + 1, close) });
    i = close + 1;
  }
  return blocks;
}

const TOKEN_BLOCK_SELECTORS = {
  base: ':root',
  focusLight:
    ":root[data-theme='light'], :root:not([data-fs-skin]) [data-fs-theme='light'], :root[data-fs-skin='focus'] [data-fs-theme='light']",
  notionLight: ":root[data-fs-skin='notion']",
  notionDark: ":root[data-fs-skin='notion'][data-theme='dark']",
  grainLight: ":root[data-fs-skin='grain']",
  grainDark: ":root[data-fs-skin='grain'][data-theme='dark']",
  xdfLight: ":root[data-fs-skin='xdf']",
  xdfDark: ":root[data-fs-skin='xdf'][data-theme='dark']",
};

/** Extract the expected token blocks and fail loudly when a selector is missing or duplicated. */
export function getTokenBlocks(tokensSource) {
  const blocks = parseTopLevelBlocks(tokensSource, 'src/styles/tokens.css');
  const result = {};
  for (const [name, selector] of Object.entries(TOKEN_BLOCK_SELECTORS)) {
    const matches = blocks.filter((block) => block.selector === selector);
    if (matches.length === 0) {
      throw new Error(
        `[focus-study-ui] Could not find token block "${selector}" in src/styles/tokens.css. ` +
          'If the selector changed intentionally, update TOKEN_BLOCK_SELECTORS in scripts/build-css.mjs.',
      );
    }
    if (matches.length > 1) {
      throw new Error(
        `[focus-study-ui] Duplicate token block "${selector}" in src/styles/tokens.css.`,
      );
    }
    result[name] = matches[0].body;
  }
  return result;
}

/** Read --fs-* custom property declarations from a token block. */
export function declarations(block, label = 'token block') {
  const result = {};
  const matches = block.matchAll(/--fs-[a-z0-9-]+\s*:\s*[^;]+;/g);
  for (const match of matches) {
    const declaration = match[0].slice(0, -1);
    const separator = declaration.indexOf(':');
    const name = declaration.slice(0, separator).trim();
    const value = declaration.slice(separator + 1).replace(/\s+/g, ' ').trim();
    result[name] = value;
  }
  if (Object.keys(result).length === 0) {
    throw new Error(`[focus-study-ui] ${label} contains no --fs-* declarations.`);
  }
  return result;
}

const notionSourcePalette = {
  action: '#0075de',
  actionSoft: '#e6f3fe',
  actionDeep: '#005bab',
  lavender: '#eadbfa',
  portraitRed: '#f64932',
  portraitRedDeep: '#e32d14',
  portraitBlue: '#097fe8',
  portraitYellow: '#ffb110',
  portraitYellowDeep: '#e89d01',
  white: '#ffffff',
  panel: '#f9f9f8',
  warmGray: '#f6f5f4',
  hairline: '#e6e6e6',
  contextGray: '#757575',
  readingInk: '#1a1a1a',
  headlineInk: '#0d0d0d',
  black: '#000000',
  pricingWash: '#f2f9ff',
  technicalBlue: '#1313ba',
  technicalPaper: '#f6f6fc',
  technicalMuted: '#6363d1',
  codeMuted: '#7171a8',
  technicalEdge: '#e8e8f8',
  tileMint: '#ddfcfa',
  tileTeal: '#03c1ba',
  tilePeach: '#ffe9d3',
  tileOrange: '#ff6522',
  tilePurple: '#f7e5ff',
  tileViolet: '#a361ff',
};

// Transcribed from the supplied "Grain — mint lit workspaces" design reference. The
// accessible action/feedback shades in CSS are derived from these source colors where needed.
const grainSourcePalette = {
  actionGreen: '#009959',
  actionGreenBright: '#00b96c',
  mintInsetLight: '#ddfbef',
  mintInsetShade: '#f2f9f6',
  iceEdge: '#c9e2f5',
  black: '#000000',
  numeralInk: '#0a0a0a',
  controlInk: '#141414',
  graphite: '#313232',
  supportGraphite: '#545454',
  detailGray: '#707070',
  quietGray: '#949494',
  neutralOutline: '#c9c9c9',
  softActionGray: '#e6e6e6',
  softHairline: '#f0f0f0',
  nearWhite: '#fafafa',
  white: '#ffffff',
  planPaper: '#f7fcf9',
  audienceHighlighter: '#99ffd5',
  comparisonHighlighter: '#b3ffdf',
  offerCharcoal: '#272727',
  planNameGray: '#444444',
  planGroupGray: '#6b6b6b',
};

// Transcribed from the supplied one-page "XDF_Color_Pattern.pdf" brand color sheet:
// standard XDF Green (Pantone 329C) plus six green/teal and six orange/yellow auxiliaries.
const xdfSourcePalette = {
  brandGreen: '#00695f',
  greenDeepest: '#005256',
  greenDark: '#005e5a',
  greenTeal: '#007572',
  greenFresh: '#00896c',
  greenBright: '#009380',
  tealLight: '#35b597',
  orangeDeep: '#ec6c00',
  orange: '#ef8200',
  orangeLight: '#f39800',
  amber: '#f6ab00',
  amberLight: '#fabe32',
  yellow: '#ffd21e',
};

/** Build the deterministic token map text (tokens.json) from the CSS token source. */
export function buildTokenArtifact(root = resolve('.')) {
  const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const tokensSource = readFileSync(join(root, 'src', 'styles', 'tokens.css'), 'utf8');
  const blocks = getTokenBlocks(tokensSource);

  const baseTokens = declarations(blocks.base, ':root');
  const focusLightOverrides = declarations(blocks.focusLight, 'Focus light block');
  const notionLightOverrides = declarations(blocks.notionLight, 'Notion light block');
  const notionDarkOverrides = declarations(blocks.notionDark, 'Notion dark block');
  const grainLightOverrides = declarations(blocks.grainLight, 'Grain light block');
  const grainDarkOverrides = declarations(blocks.grainDark, 'Grain dark block');
  const xdfLightOverrides = declarations(blocks.xdfLight, 'XDF light block');
  const xdfDarkOverrides = declarations(blocks.xdfDark, 'XDF dark block');

  function resolved(overrides = {}) {
    return { ...baseTokens, ...overrides };
  }

  const tokenJson = {
    name: 'Focus Study UI',
    description:
      'A study desk design system with four color skins. Focus Indigo is dark-first with a light mode; Notion, Grain and XDF are light-first with dark companions. Shared type, spacing, radii and motion stay constant across skins.',
    version: packageJson.version,
    prefix: 'fs',
    source: 'src/styles/tokens.css',
    defaultSkin: 'focus',
    defaultTheme: 'dark',
    skinAttribute: 'data-fs-skin',
    themeAttribute: 'data-theme',
    skins: {
      focus: {
        label: 'Focus Indigo',
        description:
          'The original dark-first indigo study desk: deep navy surfaces, indigo glow and quiet rounded depth.',
        defaultTheme: 'dark',
        themes: {
          dark: { label: 'Indigo Night', tokens: resolved() },
          light: { label: 'Indigo Day', tokens: resolved(focusLightOverrides) },
        },
      },
      notion: {
        label: 'Notion',
        description:
          'A paper-bright color skin extracted from the Notion design reference: white and warm-gray fields, ink type, action blue, lavender and saturated portrait/tile accents.',
        defaultTheme: 'light',
        sourceDocument: 'Notion — work with a wink',
        sourcePalette: notionSourcePalette,
        themes: {
          dark: { label: 'Notion Ink', tokens: resolved(notionDarkOverrides) },
          light: { label: 'Notion Paper', tokens: resolved(notionLightOverrides) },
        },
      },
      grain: {
        label: 'Grain',
        description:
          'A mint-lit color skin extracted from the Grain design reference: milk-white and graphite grounds, action green, mint and ice-blue washes.',
        defaultTheme: 'light',
        sourceDocument: 'Grain — mint lit workspaces',
        sourcePalette: grainSourcePalette,
        themes: {
          dark: { label: 'Grain Night', tokens: resolved(grainDarkOverrides) },
          light: { label: 'Grain Mint', tokens: resolved(grainLightOverrides) },
        },
      },
      xdf: {
        label: 'XDF',
        description:
          'A brand color skin extracted from XDF_Color_Pattern.pdf: standard XDF Green #00695F, six green/teal shades and six orange/yellow shades.',
        defaultTheme: 'light',
        sourceDocument: 'XDF_Color_Pattern.pdf',
        sourcePalette: xdfSourcePalette,
        themes: {
          dark: { label: 'XDF Night', tokens: resolved(xdfDarkOverrides) },
          light: { label: 'XDF Green', tokens: resolved(xdfLightOverrides) },
        },
      },
    },
    // Kept for consumers of the original token map. These are Focus Indigo's dark base and
    // light overrides; use `skins` for complete resolved maps of every skin/theme pair.
    themes: {
      dark: baseTokens,
      light: focusLightOverrides,
    },
  };

  const tokenText = `${JSON.stringify(tokenJson, null, 2)}\n`;
  const stats = {
    base: Object.keys(baseTokens).length,
    notion: [Object.keys(notionLightOverrides).length, Object.keys(notionDarkOverrides).length],
    grain: [Object.keys(grainLightOverrides).length, Object.keys(grainDarkOverrides).length],
    xdf: [Object.keys(xdfLightOverrides).length, Object.keys(xdfDarkOverrides).length],
  };
  return { tokenJson, tokenText, stats };
}

/** Build the standalone stylesheet bundle from the layered CSS sources. */
export function buildCssArtifact(root = resolve('.')) {
  const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const stylesDir = join(root, 'src', 'styles');
  const layerContents = LAYERED_FILES.map((file) => readFileSync(join(stylesDir, file), 'utf8'));
  const banner = `/*! Focus Study UI v${packageJson.version} — ${BANNER_URL} */\n`;
  const standalone = `${banner}${layerContents.join('\n\n')}`;
  return { layerContents, standalone };
}

function normalizeEol(text) {
  return text.replace(/\r\n/g, '\n');
}

function run({ check = false } = {}) {
  const root = resolve('.');
  const { tokenText, stats } = buildTokenArtifact(root);
  const { standalone } = buildCssArtifact(root);

  if (check) {
    const tokensPath = join(root, 'tokens.json');
    if (!existsSync(tokensPath)) {
      throw new Error('[focus-study-ui] tokens.json is missing. Run pnpm build:lib (or pnpm build).');
    }
    const actual = readFileSync(tokensPath, 'utf8');
    if (normalizeEol(actual) !== normalizeEol(tokenText)) {
      throw new Error(
        '[focus-study-ui] tokens.json is out of date. Run pnpm build:lib (or pnpm build) and commit the generated file.',
      );
    }
    console.log(
      `[focus-study-ui] tokens.json is up to date (${stats.base} base tokens; ${stats.notion[0]}/${stats.notion[1]} notion overrides; ${stats.grain[0]}/${stats.grain[1]} grain overrides; ${stats.xdf[0]}/${stats.xdf[1]} xdf overrides).`,
    );
    return;
  }

  const stylesDir = join(root, 'src', 'styles');
  const dist = join(root, 'dist');
  const distStyles = join(dist, 'styles');
  mkdirSync(distStyles, { recursive: true });
  for (const file of LAYERED_FILES) {
    copyFileSync(join(stylesDir, file), join(distStyles, file));
  }
  copyFileSync(join(stylesDir, 'index.css'), join(distStyles, 'index.css'));
  writeFileSync(join(dist, 'focus-study-ui.css'), standalone, 'utf8');
  writeFileSync(join(root, 'tokens.json'), tokenText, 'utf8');
  writeFileSync(join(dist, 'tokens.json'), tokenText, 'utf8');

  console.log(
    `[focus-study-ui] CSS bundle: ${LAYERED_FILES.join(', ')} -> dist/focus-study-ui.css (${standalone.length} chars); tokens.json (${stats.base} base tokens; ${stats.notion[0]}/${stats.notion[1]} notion overrides; ${stats.grain[0]}/${stats.grain[1]} grain overrides; ${stats.xdf[0]}/${stats.xdf[1]} xdf overrides)`,
  );
}

const isMain =
  process.argv[1] !== undefined && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  try {
    run({ check: process.argv.includes('--check') });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
