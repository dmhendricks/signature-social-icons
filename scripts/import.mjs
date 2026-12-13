// Write normalized glyphs to src/svg/ for the icons in src/icons.json.
//
// Usage:
//   npm run import                    every icon whose src/svg file is missing
//   npm run import -- github gab      these icons, overwriting existing files
//   npm run import -- --force         every icon, overwriting existing files
//
// Glyph sources, from each icon's "source" in the manifest:
//   simple-icons/<slug>               node_modules/simple-icons
//   fontawesome/<brands|solid>/<id>   node_modules/@fortawesome/fontawesome-free
//   custom                            src/incoming/<name>.svg (raw, not committed)
// Legacy icons are skipped.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalize } from './lib/normalize.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => join(ROOT, ...p);
const json = p => JSON.parse(readFileSync(at(p), 'utf8'));

const manifest = json('src/icons.json');
const versions = {
  'simple-icons': json('node_modules/simple-icons/package.json').version,
  fontawesome: json('node_modules/@fortawesome/fontawesome-free/package.json').version,
};

function resolve(name, source) {
  if (source === 'custom') {
    return { file: at('src/incoming', `${name}.svg`), extract: 'white' };
  }
  const [set, ...rest] = source.split('/');
  const id = rest.join('/');
  if (set === 'simple-icons') {
    return {
      file: at('node_modules/simple-icons/icons', `${id}.svg`),
      extract: 'all',
      comment: `Simple Icons ${versions[set]} (${id}), CC0 1.0`,
    };
  }
  if (set === 'fontawesome') {
    return {
      file: at('node_modules/@fortawesome/fontawesome-free/svgs', `${id}.svg`),
      extract: 'all',
      comment: `Font Awesome Free ${versions[set]} (${id}), CC BY 4.0, https://fontawesome.com/license/free`,
    };
  }
  throw new Error(`unknown source "${source}"`);
}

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
    const { file, extract, comment } = resolve(name, icon.source);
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
