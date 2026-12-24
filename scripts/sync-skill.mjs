import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const root = resolve('.');
const skillRoot = join(root, 'skill', 'focus-study-ui');
const references = join(skillRoot, 'references');
const assets = join(skillRoot, 'assets');
const reactSource = join(root, 'src', 'react');
const reactAssets = join(assets, 'react');

mkdirSync(references, { recursive: true });
mkdirSync(assets, { recursive: true });

cpSync(join(root, 'spec.md'), join(references, 'design-system.md'));
cpSync(join(root, 'dist', 'focus-study-ui.css'), join(assets, 'focus-study-ui.css'));
cpSync(join(root, 'src', 'styles', 'tokens.css'), join(assets, 'tokens.css'));
cpSync(join(root, 'tokens.json'), join(assets, 'tokens.json'));

rmSync(reactAssets, { recursive: true, force: true });
cpSync(reactSource, reactAssets, {
  recursive: true,
  filter(source) {
    const rel = relative(reactSource, source);
    const parts = rel.split(sep);
    return !parts.includes('__tests__') && !rel.endsWith('.test.ts') && !rel.endsWith('.test.tsx');
  },
});

const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const skillVersion = `\n\n---\n\n_Synced from Focus Study UI v${packageJson.version} by \`pnpm sync:skill\`._\n`;
const skillSpec = readFileSync(join(references, 'design-system.md'), 'utf8');
writeFileSync(join(references, 'design-system.md'), `${skillSpec}${skillVersion}`, 'utf8');

console.log(
  '[focus-study-ui] skill assets synced: references/design-system.md, assets/focus-study-ui.css, assets/tokens.css, assets/tokens.json, assets/react/',
);