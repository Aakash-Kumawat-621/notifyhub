// Runs after `npm install`: the demo uses the Node and React packages from
// this repository (../../packages), so build them if they aren't built yet.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

for (const name of ['node', 'react']) {
  const dir = fileURLToPath(
    new URL(`../../../packages/${name}/`, import.meta.url),
  );
  if (existsSync(`${dir}dist/index.js`)) continue;
  console.log(`Building packages/${name} (first install only)…`);
  execSync('npm ci && npm run build', { cwd: dir, stdio: 'inherit' });
}
