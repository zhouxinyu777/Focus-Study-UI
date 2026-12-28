import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const repoRoot = process.argv[2];
if (!repoRoot) throw new Error('repo root argument is required');
const { buildExpectedSkillFiles, checkSkill, syncSkill } = await import(
  pathToFileURL(join(repoRoot, 'scripts', 'sync-skill.mjs')).href
);

const sandbox = mkdtempSync(join(tmpdir(), 'focus-study-ui-sync-'));
try {
  cpSync(join(repoRoot, 'package.json'), join(sandbox, 'package.json'));
  cpSync(join(repoRoot, 'spec.md'), join(sandbox, 'spec.md'));
  cpSync(join(repoRoot, 'docs'), join(sandbox, 'docs'), { recursive: true });
  cpSync(join(repoRoot, 'src', 'styles'), join(sandbox, 'src', 'styles'), { recursive: true });
  cpSync(join(repoRoot, 'src', 'react'), join(sandbox, 'src', 'react'), { recursive: true });

  const skillRoot = join(sandbox, 'skill', 'focus-study-ui');
  mkdirSync(join(skillRoot, 'assets', 'react'), { recursive: true });
  mkdirSync(join(skillRoot, 'references'), { recursive: true });
  writeFileSync(join(skillRoot, 'assets', 'react', 'Stale.tsx'), 'stale');
  writeFileSync(join(skillRoot, 'references', 'notion-skin.md'), 'legacy');
  writeFileSync(join(skillRoot, 'SKILL.md'), 'manual skill instructions\n');

  syncSkill(sandbox);
  if (existsSync(join(skillRoot, 'assets', 'react', 'Stale.tsx'))) {
    throw new Error('stale React asset was not removed');
  }
  if (existsSync(join(skillRoot, 'references', 'notion-skin.md'))) {
    throw new Error('legacy notion reference was not removed');
  }
  if (readFileSync(join(skillRoot, 'SKILL.md'), 'utf8') !== 'manual skill instructions\n') {
    throw new Error('manual SKILL.md was modified');
  }
  checkSkill(sandbox);

  const expected = buildExpectedSkillFiles(sandbox);
  for (const rel of expected.keys()) {
    const full = join(skillRoot, ...rel.split('/'));
    if (!existsSync(full)) throw new Error(`missing synced file: ${rel}`);
    if (rel.includes('__tests__') || rel.endsWith('.test.ts') || rel.endsWith('.test.tsx')) {
      throw new Error(`test file was synced into skill assets: ${rel}`);
    }
  }

  // Running sync again must be a no-op and remain idempotent.
  const before = new Map(
    [...expected.keys()].map((rel) => [
      rel,
      readFileSync(join(skillRoot, ...rel.split('/')), 'utf8').replace(/\r\n/g, '\n'),
    ]),
  );
  syncSkill(sandbox);
  for (const [rel, content] of before) {
    const after = readFileSync(join(skillRoot, ...rel.split('/')), 'utf8').replace(/\r\n/g, '\n');
    if (after !== content) throw new Error(`second sync changed content: ${rel}`);
  }
  console.log('SYNC_OK');
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
