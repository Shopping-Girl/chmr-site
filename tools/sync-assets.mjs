// Copies the archived media out of capture/ into public/ so Next can serve it.
//
// capture/ is the immutable Phase 0 archive and the single source of truth;
// public/uploads is a derived build artifact and is not committed. Runs as part
// of `npm run build`, so deployments reproduce it from the archive.

import { cp, mkdir, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'capture', 'uploads');
const DEST = join(ROOT, 'public', 'uploads');

try {
  await stat(SRC);
} catch {
  console.error(`No archive found at ${SRC}. Run \`npm run capture\` first.`);
  process.exit(1);
}

await mkdir(dirname(DEST), { recursive: true });
await cp(SRC, DEST, { recursive: true });
console.log('Synced capture/uploads -> public/uploads');
