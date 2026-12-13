// Render PNGs for every non-legacy icon in src/icons.json, in every style and
// size from src/config.mjs.
//
// Usage:
//   npm run build                     write icons/<style>/<size>px/<name>.png
//   npm run build -- --out preview    write under another folder instead
//   npm run build -- x github         only these icons
//
// Legacy icons are skipped and no file is ever deleted. Files whose bytes
// haven't changed are left alone.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { at, readManifest } from './lib/manifest.mjs';
import { readGlyph, compose, renderPng } from './lib/compose.mjs';
import { sizes, styles } from '../src/config.mjs';

const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
const outDir = outIndex >= 0 ? at(args[outIndex + 1]) : at('icons');
const named = args.filter((a, i) => !a.startsWith('--') && !(outIndex >= 0 && i === outIndex + 1));

const manifest = readManifest();
for (const n of named) if (!manifest[n]) throw new Error(`"${n}" is not in src/icons.json`);

let written = 0, unchanged = 0;
for (const [name, icon] of Object.entries(manifest)) {
  if (icon.legacy || (named.length && !named.includes(name))) continue;
  const glyph = readGlyph(name);
  for (const [styleName, style] of Object.entries(styles)) {
    const svg = compose(icon, glyph, style);
    for (const px of sizes) {
      const dir = join(outDir, styleName, `${px}px`);
      const file = join(dir, `${name}.png`);
      const png = renderPng(svg, px);
      if (existsSync(file) && readFileSync(file).equals(png)) { unchanged++; continue; }
      mkdirSync(dir, { recursive: true });
      writeFileSync(file, png);
      written++;
    }
  }
}
console.log(`${written} written, ${unchanged} unchanged`);
