// Copies the app's framework-free types (src/types) and policy files into functions/src/shared
// so the server and the app share one data model and one set of rules. Cloud Functions deploys only this folder,
// so it cannot import from ../src directly. The copy is generated; do not edit it.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const from = join(here, '..', '..', 'src', 'types');
const to = join(here, '..', 'src', 'shared');

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(from, to, { recursive: true });
// Framework-free constants the server also enforces. They must not import anything.
for (const file of ['policy.ts', 'childNotice.ts']) {
  cpSync(join(here, '..', '..', 'src', 'constants', file), join(to, file));
}

// NodeNext module resolution needs explicit .js extensions on relative imports.
for (const file of readdirSync(to)) {
  if (!file.endsWith('.ts')) continue;
  const path = join(to, file);
  const src = readFileSync(path, 'utf8').replace(/from '(\.\/[^']+)'/g, "from '$1.js'");
  writeFileSync(path, `// GENERATED from src/types and src/constants by scripts/sync-shared.mjs. Do not edit.\n${src}`);
}
console.log(`Synced shared types → ${to}`);
