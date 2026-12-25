import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve('.');
const stylesDir = join(root, 'src', 'styles');
const dist = join(root, 'dist');
const distStyles = join(dist, 'styles');
const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const layeredFiles = ['tokens.css', 'base.css', 'components.css', 'signature.css'];
const layerContents = layeredFiles.map((file) => readFileSync(join(stylesDir, file), 'utf8'));

mkdirSync(distStyles, { recursive: true });
for (const file of layeredFiles) {
  copyFileSync(join(stylesDir, file), join(distStyles, file));
}
copyFileSync(join(stylesDir, 'index.css'), join(distStyles, 'index.css'));

const banner = `/*! Focus Study UI v${packageJson.version} — https://github.com/zhouxinyu777/Focus-Study-UI */\n`;
const standalone = `${banner}${layerContents.join('\n\n')}`;
writeFileSync(join(dist, 'focus-study-ui.css'), standalone, 'utf8');

const tokensSource = readFileSync(join(stylesDir, 'tokens.css'), 'utf8');

function blockOf(source, openingPattern) {
  const match = source.match(openingPattern);
  if (!match) throw new Error(`Could not find token block: ${openingPattern}`);
  return match[1];
}

function declarations(block) {
  const result = {};
  const matches = block.matchAll(/--fs-[a-z0-9-]+\s*:\s*[^;]+;/g);
  for (const match of matches) {
    const declaration = match[0].slice(0, -1);
    const separator = declaration.indexOf(':');
    const name = declaration.slice(0, separator).trim();
    const value = declaration.slice(separator + 1).replace(/\s+/g, ' ').trim();
    result[name] = value;
  }
  return result;
}

const baseTokens = declarations(blockOf(tokensSource, /:root\s*\{([\s\S]*?)\n\}/));
const focusLightOverrides = declarations(
  blockOf(
    tokensSource,
    /:root\[data-theme='light'\],\s*\[data-fs-theme='light'\]\s*\{([\s\S]*?)\n\}/,
  ),
);
const notionLightOverrides = declarations(
  blockOf(tokensSource, /:root\[data-fs-skin='notion'\]\s*\{([\s\S]*?)\n\}/),
);
const notionDarkOverrides = declarations(
  blockOf(
    tokensSource,
    /:root\[data-fs-skin='notion'\]\[data-theme='dark'\]\s*\{([\s\S]*?)\n\}/,
  ),
);
const grainLightOverrides = declarations(
  blockOf(tokensSource, /:root\[data-fs-skin='grain'\]\s*\{([\s\S]*?)\n\}/),
);
const grainDarkOverrides = declarations(
  blockOf(
    tokensSource,
    /:root\[data-fs-skin='grain'\]\[data-theme='dark'\]\s*\{([\s\S]*?)\n\}/,
  ),
);
const xdfLightOverrides = declarations(
  blockOf(tokensSource, /:root\[data-fs-skin='xdf'\]\s*\{([\s\S]*?)\n\}/),
);
const xdfDarkOverrides = declarations(
  blockOf(
    tokensSource,
    /:root\[data-fs-skin='xdf'\]\[data-theme='dark'\]\s*\{([\s\S]*?)\n\}/,
  ),
);

function resolved(overrides = {}) {
  return { ...baseTokens, ...overrides };
}

// The Notion palette is transcribed from the supplied "Notion — work with a wink" design
// reference. Some text shades are derived slightly darker for readable contrast on paper.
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
writeFileSync(join(root, 'tokens.json'), tokenText, 'utf8');
writeFileSync(join(dist, 'tokens.json'), tokenText, 'utf8');

console.log(
  `[focus-study-ui] CSS bundle: ${layeredFiles.join(', ')} -> dist/focus-study-ui.css (${standalone.length} chars); tokens.json (${Object.keys(baseTokens).length} base tokens; ${Object.keys(notionLightOverrides).length}/${Object.keys(notionDarkOverrides).length} notion overrides; ${Object.keys(grainLightOverrides).length}/${Object.keys(grainDarkOverrides).length} grain overrides; ${Object.keys(xdfLightOverrides).length}/${Object.keys(xdfDarkOverrides).length} xdf overrides)`,
);
