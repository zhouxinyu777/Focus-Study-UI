import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve('dist');

// Clear the contents rather than removing the directory itself: Windows can hold a directory
// handle while its files are writable, which made a root-level rmSync fail intermittently.
mkdirSync(dist, { recursive: true });
if (existsSync(dist)) {
  for (const entry of readdirSync(dist)) {
    rmSync(join(dist, entry), {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
}
console.log('[focus-study-ui] dist contents cleaned');