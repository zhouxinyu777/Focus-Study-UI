import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKIN_IDS } from '..';

const repoRoot = resolve(process.cwd());
const tokensCssPath = join(repoRoot, 'src/styles/tokens.css');
const FOCUS_LIGHT_SELECTOR =
  ":root[data-theme='light'], :root:not([data-fs-skin]) [data-fs-theme='light'], :root[data-fs-skin='focus'] [data-fs-theme='light']";

interface CssBlock {
  selector: string;
  body: string;
  index: number;
}

function normalizeSelector(selector: string): string {
  return selector.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ').trim();
}

function parseTopLevelBlocks(source: string): CssBlock[] {
  const withoutComments = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks: CssBlock[] = [];
  let index = 0;
  let position = 0;
  while (position < withoutComments.length) {
    const open = withoutComments.indexOf('{', position);
    if (open === -1) break;
    const selector = normalizeSelector(withoutComments.slice(position, open));
    let depth = 1;
    let cursor = open + 1;
    while (cursor < withoutComments.length && depth > 0) {
      if (withoutComments[cursor] === '{') depth += 1;
      else if (withoutComments[cursor] === '}') depth -= 1;
      cursor += 1;
    }
    if (depth !== 0) throw new Error(`Unterminated CSS block for selector ${selector}`);
    blocks.push({ selector, body: withoutComments.slice(open + 1, cursor - 1), index: index++ });
    position = cursor;
  }
  return blocks;
}

function tokenCount(body: string): number {
  return [...body.matchAll(/--fs-[a-z0-9-]+\s*:/g)].length;
}

function listFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

describe('token stylesheet contract', () => {
  const tokensSource = readFileSync(tokensCssPath, 'utf8');
  const blocks = parseTopLevelBlocks(tokensSource);
  const bySelector = new Map(blocks.map((block) => [block.selector, block]));

  it('orders Focus base/light first, then each skin light followed by dark', () => {
    const base = bySelector.get(':root');
    const focusLight = bySelector.get(FOCUS_LIGHT_SELECTOR);
    expect(base, 'missing :root base block').toBeDefined();
    expect(focusLight, `missing Focus light block: ${FOCUS_LIGHT_SELECTOR}`).toBeDefined();
    expect(tokenCount(base!.body)).toBeGreaterThan(0);
    expect(tokenCount(focusLight!.body)).toBeGreaterThan(0);
    expect(base!.body).toContain('color-scheme: dark');
    expect(focusLight!.body).toContain('color-scheme: light');
    expect(base!.index).toBeLessThan(focusLight!.index);

    let previousIndex = focusLight!.index;
    for (const skin of SKIN_IDS) {
      if (skin === 'focus') continue;
      const lightSelector = `:root[data-fs-skin='${skin}']`;
      const darkSelector = `:root[data-fs-skin='${skin}'][data-theme='dark']`;
      const light = bySelector.get(lightSelector);
      const dark = bySelector.get(darkSelector);
      expect(light, `missing light token block for skin ${skin}`).toBeDefined();
      expect(dark, `missing dark token block for skin ${skin}`).toBeDefined();
      expect(tokenCount(light!.body), `empty light tokens for ${skin}`).toBeGreaterThan(0);
      expect(tokenCount(dark!.body), `empty dark tokens for ${skin}`).toBeGreaterThan(0);
      expect(light!.index, `${skin} light must follow the previous skin`).toBeGreaterThan(
        previousIndex,
      );
      expect(dark!.index, `${skin} dark must immediately follow light in cascade order`).toBeGreaterThan(
        light!.index,
      );
      previousIndex = dark!.index;
    }
  });

  it('gates wrapper light theme selectors to Focus or an unskinned root', () => {
    const focusLight = bySelector.get(FOCUS_LIGHT_SELECTOR);
    expect(focusLight).toBeDefined();
    const selectors = focusLight!.selector.split(',').map((part) => part.trim());
    expect(selectors).toContain(":root[data-theme='light']");
    expect(selectors).not.toContain("[data-fs-theme='light']");
    expect(selectors).toContain(":root:not([data-fs-skin]) [data-fs-theme='light']");
    expect(selectors).toContain(":root[data-fs-skin='focus'] [data-fs-theme='light']");
    for (const skin of SKIN_IDS) {
      if (skin === 'focus') continue;
      for (const selector of selectors) {
        if (selector.includes("[data-fs-theme='light']")) {
          expect(selector).not.toContain(`data-fs-skin='${skin}'`);
        }
      }
    }
    for (const block of blocks) {
      for (const part of block.selector.split(',').map((selector) => selector.trim())) {
        if (!part.includes("[data-fs-theme='light']")) continue;
        expect([
          ":root:not([data-fs-skin]) [data-fs-theme='light']",
          ":root[data-fs-skin='focus'] [data-fs-theme='light']",
        ]).toContain(part);
      }
    }
  });

  it('documents the cascade ordering requirement in tokens.css', () => {
    expect(tokensSource).toContain('Cascade order is intentional and load-bearing');
    expect(tokensSource).toContain('Keep this order when editing');
  });
});

describe('generated token drift and build-css guards', () => {
  function runBuilderScript(script: string): string {
    return execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
  }

  it('regenerates tokens.json deterministically and matches the committed file', () => {
    const script =
      "import { buildTokenArtifact } from './scripts/build-css.mjs';" +
      'process.stdout.write(buildTokenArtifact(process.cwd()).tokenText);';
    const first = runBuilderScript(script);
    const second = runBuilderScript(script);
    expect(second).toBe(first);
    const committed = readFileSync(join(repoRoot, 'tokens.json'), 'utf8');
    expect(first.replace(/\r\n/g, '\n')).toBe(committed.replace(/\r\n/g, '\n'));
    expect(first).not.toContain('\r\n');

    const parsed = JSON.parse(committed) as {
      version: string;
      skins: Record<string, { themes: Record<string, Record<string, string>> }>;
      themes: Record<string, Record<string, string>>;
    };
    expect(Object.keys(parsed).sort()).toEqual([
      'defaultSkin',
      'defaultTheme',
      'description',
      'name',
      'prefix',
      'skinAttribute',
      'skins',
      'source',
      'themeAttribute',
      'themes',
      'version',
    ]);
    expect(Object.keys(parsed.themes).sort()).toEqual(['dark', 'light']);
    expect(Object.keys(parsed.skins).sort()).toEqual([...SKIN_IDS].sort());
    for (const skin of SKIN_IDS) {
      expect(Object.keys(parsed.skins[skin].themes).sort()).toEqual(['dark', 'light']);
    }
  });

  it('passes --check against committed artifacts', () => {
    const buildCheck = execFileSync(process.execPath, ['scripts/build-css.mjs', '--check'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    expect(buildCheck).toContain('tokens.json is up to date');
    const skillCheck = execFileSync(process.execPath, ['scripts/sync-skill.mjs', '--check'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    expect(skillCheck).toContain('skill assets are up to date');
  });

  it('fails loudly when a required token selector block is missing', () => {
    const script =
      "import { getTokenBlocks } from './scripts/build-css.mjs';" +
      "try { getTokenBlocks(':root { --fs-bg: #000; }'); console.error('NO_ERROR'); process.exit(2); }" +
      'catch (error) { console.log(error.message); }';
    const output = runBuilderScript(script);
    expect(output).toContain('[focus-study-ui]');
    expect(output).toContain('tokens.css');
    expect(output).toContain('Could not find token block');
    expect(output).toContain(FOCUS_LIGHT_SELECTOR);
  });

  it('rejects malformed CSS blocks instead of silently truncating output', () => {
    const script =
      "import { getTokenBlocks } from './scripts/build-css.mjs';" +
      "try { getTokenBlocks(':root { --fs-bg: #000;'); console.error('NO_ERROR'); process.exit(2); }" +
      'catch (error) { console.log(error.message); }';
    const output = runBuilderScript(script);
    expect(output).toContain('Unterminated CSS block');
  });

  it('syncs the expected skill files without stale files or tests', () => {
    const output = execFileSync(
      process.execPath,
      [join(repoRoot, 'src/react/__tests__/helpers/sync-skill-sandbox.mjs'), repoRoot],
      { cwd: repoRoot, encoding: 'utf8' },
    );
    expect(output).toContain('SYNC_OK');

    const expectedScript =
      "import { buildExpectedSkillFiles } from './scripts/sync-skill.mjs';" +
      "console.log(JSON.stringify([...buildExpectedSkillFiles(process.cwd()).keys()]));";
    const expectedKeys = JSON.parse(runBuilderScript(expectedScript)) as string[];
    const skillRoot = join(repoRoot, 'skill/focus-study-ui');
    const actualKeys: string[] = [];
    for (const managed of ['references', 'assets']) {
      const dir = join(skillRoot, managed);
      if (!existsSync(dir)) continue;
      for (const full of listFiles(dir)) {
        actualKeys.push(relative(skillRoot, full).split(sep).join('/'));
      }
    }
    expect(actualKeys.sort()).toEqual(expectedKeys.sort());
    expect(expectedKeys.some((key) => key.includes('__tests__') || key.endsWith('.test.tsx'))).toBe(
      false,
    );
  });
});
