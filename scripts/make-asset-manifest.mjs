// Regenerates scripts/asset-manifest.json: sha256 of every file under public/
// that obol.org served before the rebuild. Run it only when you deliberately
// add, replace or remove a legacy file, and say so in the PR.
//   node scripts/make-asset-manifest.mjs            (from public/, current tree)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const manifestPath = join(root, 'scripts/asset-manifest.json');
const current = JSON.parse(readFileSync(manifestPath, 'utf8'));
const extra = process.argv.slice(2); // new legacy paths to start tracking, relative to public/
const out = {};
for (const p of [...Object.keys(current), ...extra]) {
  try {
    out[p] = createHash('sha256').update(readFileSync(join(root, 'public', p))).digest('hex');
  } catch {
    console.warn(`dropped (no longer in public/): ${p}`);
  }
}
writeFileSync(manifestPath, `${JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1)}\n`);
console.log(`asset-manifest.json: ${Object.keys(out).length} files`);
