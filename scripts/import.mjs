// Write normalized glyphs to src/svg/ for the icons in src/icons.json.
//
// Usage:
//   npm run import                    every icon whose src/svg file is missing
//   npm run import -- github gab      these icons, overwriting existing files
//   npm run import -- --force         every icon, overwriting existing files
//
// Glyph sources are described in scripts/lib/sources.mjs.
// Legacy icons are skipped.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { normalize } from './lib/normalize.mjs';
import { ROOT, at, tidyManifest } from './lib/manifest.mjs';
import { resolveSource } from './lib/sources.mjs';

const manifest = tidyManifest();

const args = process.argv.slice(2);
const force = args.includes('--force');
const named = args.filter(a => !a.startsWith('--'));
for (const n of named) if (!manifest[n]) throw new Error(`"${n}" is not in src/icons.json`);

mkdirSync(at('src/svg'), { recursive: true });
let written = 0, skipped = 0, failed = 0;

for (const [name, icon] of Object.entries(manifest)) {
  if (named.length && !named.includes(name)) continue;
  if (icon.legacy) { if (named.includes(name)) console.warn(`${name}: legacy, skipped`); continue; }

  const out = at('src/svg', `${name}.svg`);
  if (existsSync(out) && !force && !named.length) { skipped++; continue; }

  try {
    const { file, extract, comment } = resolveSource(name, icon.source);
    if (!existsSync(file)) throw new Error(`source file not found: ${file.replace(ROOT + '/', '')}`);
    writeFileSync(out, normalize(readFileSync(file, 'utf8'), { extract: icon.extract ?? extract, comment }));
    written++;
  } catch (err) {
    console.error(`${name}: ${err.message}`);
    failed++;
  }
}

console.log(`${written} written, ${skipped} already present, ${failed} failed`);
if (failed) process.exit(1);
