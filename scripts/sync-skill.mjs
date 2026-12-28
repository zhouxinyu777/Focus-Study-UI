import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildCssArtifact, buildTokenArtifact } from './build-css.mjs';

const MANAGED_DIRECTORIES = ['references', 'assets'];

function normalizeEol(text) {
  return text.replace(/\r\n/g, '\n');
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function toPosix(path) {
  return path.split(sep).join('/');
}

function pruneEmptyDirectories(dir, stopAt) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) pruneEmptyDirectories(join(dir, entry.name), stopAt);
  }
  if (dir !== stopAt && readdirSync(dir).length === 0) rmdirSync(dir);
}

function collectReactSources(reactSource) {
  const result = new Map();
  for (const full of listFiles(reactSource)) {
    const rel = relative(reactSource, full);
    const parts = rel.split(sep);
    if (parts.includes('__tests__') || rel.endsWith('.test.ts') || rel.endsWith('.test.tsx')) {
      continue;
    }
    result.set(toPosix(rel), readFileSync(full, 'utf8'));
  }
  // Sort for deterministic logs and writes across platforms/filesystems.
  return new Map([...result.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

/** Compute every generated skill file in memory from the repository sources. */
export function buildExpectedSkillFiles(root = resolve('.')) {
  const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const footer = `\n\n---\n\n_Synced from Focus Study UI v${packageJson.version} by \`pnpm sync:skill\`._\n`;
  const spec = readFileSync(join(root, 'spec.md'), 'utf8').replaceAll('docs/skins.md', 'skins.md');
  const expected = new Map();
  expected.set('references/design-system.md', `${spec}${footer}`);
  expected.set('references/skins.md', readFileSync(join(root, 'docs', 'skins.md'), 'utf8'));
  expected.set('assets/focus-study-ui.css', buildCssArtifact(root).standalone);
  expected.set('assets/tokens.css', readFileSync(join(root, 'src', 'styles', 'tokens.css'), 'utf8'));
  expected.set('assets/tokens.json', buildTokenArtifact(root).tokenText);
  for (const [rel, content] of collectReactSources(join(root, 'src', 'react'))) {
    expected.set(`assets/react/${rel}`, content);
  }
  return expected;
}

function compareSkillFiles(skillRoot, expected) {
  const missing = [];
  const changed = [];
  const unexpected = [];
  for (const [rel, content] of expected) {
    const full = join(skillRoot, ...rel.split('/'));
    if (!existsSync(full)) missing.push(rel);
    else if (normalizeEol(readFileSync(full, 'utf8')) !== normalizeEol(content)) changed.push(rel);
  }
  for (const managed of MANAGED_DIRECTORIES) {
    for (const full of listFiles(join(skillRoot, managed))) {
      const rel = toPosix(relative(skillRoot, full));
      if (!expected.has(rel)) unexpected.push(rel);
    }
  }
  return { missing, changed, unexpected };
}

function formatIssues(issues) {
  const lines = [];
  if (issues.missing.length > 0) lines.push(`  missing: ${issues.missing.join(', ')}`);
  if (issues.changed.length > 0) lines.push(`  out of date: ${issues.changed.join(', ')}`);
  if (issues.unexpected.length > 0) lines.push(`  unexpected/stale: ${issues.unexpected.join(', ')}`);
  return lines.join('\n');
}

export function syncSkill(root = resolve('.')) {
  const skillRoot = join(root, 'skill', 'focus-study-ui');
  const expected = buildExpectedSkillFiles(root);

  mkdirSync(join(skillRoot, 'references'), { recursive: true });
  mkdirSync(join(skillRoot, 'assets'), { recursive: true });

  // Remove the mirrored React assets wholesale so renamed/removed files cannot linger.
  rmSync(join(skillRoot, 'assets', 'react'), { recursive: true, force: true });

  for (const [rel, content] of expected) {
    const full = join(skillRoot, ...rel.split('/'));
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }

  // Remove stale files anywhere else in the generated references/assets trees.
  for (const managed of MANAGED_DIRECTORIES) {
    const dir = join(skillRoot, managed);
    for (const full of listFiles(dir)) {
      const rel = toPosix(relative(skillRoot, full));
      if (!expected.has(rel)) unlinkSync(full);
    }
    pruneEmptyDirectories(dir, dir);
  }
  mkdirSync(join(skillRoot, 'assets', 'react'), { recursive: true });

  console.log(
    '[focus-study-ui] skill assets synced: references/design-system.md, references/skins.md, assets/focus-study-ui.css, assets/tokens.css, assets/tokens.json, assets/react/',
  );
}

export function checkSkill(root = resolve('.')) {
  const skillRoot = join(root, 'skill', 'focus-study-ui');
  const expected = buildExpectedSkillFiles(root);
  const issues = compareSkillFiles(skillRoot, expected);
  if (issues.missing.length > 0 || issues.changed.length > 0 || issues.unexpected.length > 0) {
    throw new Error(
      `[focus-study-ui] skill assets are out of sync with sources:\n${formatIssues(issues)}\n` +
        'Run pnpm sync:skill (or pnpm build) and commit the regenerated files.',
    );
  }
  console.log(
    `[focus-study-ui] skill assets are up to date (${expected.size} generated files checked).`,
  );
}

const isMain =
  process.argv[1] !== undefined && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  try {
    if (process.argv.includes('--check')) checkSkill();
    else syncSkill();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}