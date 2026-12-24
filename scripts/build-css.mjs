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

const darkBlock = blockOf(tokensSource, /:root\s*\{([\s\S]*?)\n\}/);
const lightBlock = blockOf(
  tokensSource,
  /:root\[data-theme='light'\],\s*\[data-fs-theme='light'\]\s*\{([\s\S]*?)\n\}/,
);
const darkTokens = declarations(darkBlock);
const lightTokens = declarations(lightBlock);

const tokenJson = {
  name: 'Focus Study UI',
  description:
    'A dark-first, indigo-lit study desk design system. Dark includes the shared base and dark palette; light contains the light overrides.',
  version: packageJson.version,
  prefix: 'fs',
  source: 'src/styles/tokens.css',
  themes: {
    dark: darkTokens,
    light: lightTokens,
  },
};

const tokenText = `${JSON.stringify(tokenJson, null, 2)}\n`;
writeFileSync(join(root, 'tokens.json'), tokenText, 'utf8');
writeFileSync(join(dist, 'tokens.json'), tokenText, 'utf8');

console.log(
  `[focus-study-ui] CSS bundle: ${layeredFiles.join(', ')} -> dist/focus-study-ui.css (${standalone.length} chars); tokens.json (${Object.keys(darkTokens).length} dark / ${Object.keys(lightTokens).length} light tokens)`,
);
