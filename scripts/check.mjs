// Check that the manifest, glyphs and PNGs are consistent. Exits 1 on any problem.
//
// Usage:
//   npm run check
//
// Checks:
//   - src/icons.json: valid fields, in the canonical format writeManifest() produces
//   - src/svg/: one valid normalized glyph per non-legacy icon, no extras;
//     glyphs from Simple Icons or Font Awesome must match a fresh import
//   - icons/: every icon in every style and size, nothing extra, square at the
//     folder's size. Filled shapes have no see-through pixels inside; outlines
//     have an unbroken ring with a clear gap between it and the glyph. Glyphs
//     without a shape aren't cut off at the image edge
//
// It doesn't check that the PNGs match the sources: CI does that by running
// npm run build and failing if anything changed.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { PNG } from 'pngjs';
import { at, readManifest, formatManifest, FIELD_ORDER } from './lib/manifest.mjs';
import { resolveSource } from './lib/sources.mjs';
import { normalize, validateGlyph } from './lib/normalize.mjs';
import { styles } from '../src/config.mjs';

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);
const list = dir => (existsSync(at(dir)) ? readdirSync(at(dir)) : []).filter(f => !f.startsWith('.'));

// --- Manifest -------------------------------------------------------------
const manifest = readManifest();
const HEX = /^#[0-9a-f]{6}$/;
const isNum = v => typeof v === 'number' && Number.isFinite(v);

if (readFileSync(at('src/icons.json'), 'utf8') !== formatManifest(manifest)) {
  fail('src/icons.json', 'not in canonical format (npm run build or npm run import rewrites it)');
}
for (const [name, icon] of Object.entries(manifest)) {
  const where = `src/icons.json "${name}"`;
  if (!/^[a-z0-9]+$/.test(name)) fail(where, 'name must be lowercase letters and digits');
  const unknown = Object.keys(icon).filter(k => !FIELD_ORDER.includes(k));
  if (unknown.length) fail(where, `unknown field(s) ${unknown.join(', ')}`);
  if (typeof icon.title !== 'string' || !icon.title) fail(where, 'missing title');
  if (icon.legacy !== undefined && icon.legacy !== true) fail(where, 'legacy must be true or absent');
  if (icon.legacy) continue;
  if (!HEX.test(icon.color ?? '')) fail(where, 'color must be a lowercase #rrggbb');
  if (icon.fg !== undefined && !HEX.test(icon.fg)) fail(where, 'fg must be a lowercase #rrggbb');
  if (icon.size !== undefined && !(isNum(icon.size) && icon.size > 0 && icon.size <= 100)) fail(where, 'size must be a number from 1 to 100');
  if (icon.offset !== undefined && !(Array.isArray(icon.offset) && icon.offset.length === 2 && icon.offset.every(isNum))) fail(where, 'offset must be [x, y]');
  if (icon.extract !== undefined && !['all', 'white', 'holes'].includes(icon.extract)) fail(where, 'extract must be all, white or holes');
}

// --- Glyphs ---------------------------------------------------------------
const active = Object.entries(manifest).filter(([, i]) => !i.legacy);
for (const [name, icon] of active) {
  const where = `src/svg/${name}.svg`;
  if (!existsSync(at(where))) { fail(where, 'missing (run npm run import)'); continue; }
  const svg = readFileSync(at(where), 'utf8');
  try { validateGlyph(svg); } catch (e) { fail(where, e.message); continue; }

  let source;
  try { source = resolveSource(name, icon.source); } catch (e) { fail(`src/icons.json "${name}"`, e.message); continue; }
  if (source.custom) continue; // raw custom SVGs aren't committed, so there's nothing to compare
  if (!existsSync(source.file)) { fail(`src/icons.json "${name}"`, `source "${icon.source}" not found`); continue; }
  const fresh = normalize(readFileSync(source.file, 'utf8'), { extract: icon.extract ?? source.extract, comment: source.comment });
  if (fresh !== svg) fail(where, `differs from a fresh import of ${icon.source} (run npm run import -- ${name})`);
}
for (const f of list('src/svg')) {
  const name = f.replace(/\.svg$/, '');
  if (!f.endsWith('.svg') || !manifest[name] || manifest[name].legacy) fail(`src/svg/${f}`, 'not a non-legacy icon in src/icons.json');
}

// --- PNGs -----------------------------------------------------------------
// Each returns a problem for a pixel with the given alpha, r px from the center
// and ex, ey px from the nearest side and top or bottom, or undefined. Pixels on an edge are partly covered, so they're skipped.
const INSET = 3; // px inside a filled shape's edge
const EDGE = 0.75; // px either side of a ring's edge
const GAP = 2; // minimum space between ring and glyph, in % of the icon
const filledCircle = (r, alpha, px) => {
  if (r <= px / 2 - INSET && alpha < 250) return 'see-through pixel(s) inside the circle';
};
const pixelChecks = {
  circle: filledCircle,
  'circle-tint': filledCircle,
  'rounded-square'(r, alpha, px, { radius }, ex, ey) {
    const corner = px * radius / 100;
    const depth = ex < corner && ey < corner ? corner - Math.hypot(corner - ex, corner - ey) : Math.min(ex, ey);
    if (depth >= INSET && alpha < 250) return 'see-through pixel(s) inside the square';
  },
  'circle-outline'(r, alpha, px, { stroke }) {
    const inner = px * (50 - stroke) / 100;
    if (r >= inner + EDGE && r <= px / 2 - EDGE && alpha < 250) return 'see-through pixel(s) in the ring';
    if (r <= inner - EDGE && r >= inner - EDGE - Math.max(1, px * GAP / 100) && alpha > 0) return 'pixel(s) where the glyph is too close to the ring';
  },
  none(r, alpha, px, style, ex, ey) {
    if (Math.min(ex, ey) === 0 && alpha >= 250) return 'pixel(s) where the glyph is cut off at the edge';
  },
};

let checked = 0;
for (const dir of list('icons')) if (!styles[dir]) fail(`icons/${dir}`, 'not a style in src/config.mjs');
for (const [styleName, style] of Object.entries(styles)) {
  const { sizes, legacySizes = [] } = style;
  const pixelCheck = pixelChecks[style.shape];
  if (!pixelCheck) throw new Error(`no pixel check for shape "${style.shape}"`);
  const base = `icons/${styleName}`;
  for (const [name, icon] of Object.entries(manifest)) {
    for (const px of icon.legacy ? legacySizes : sizes) {
      if (!existsSync(at(base, `${px}px`, `${name}.png`))) fail(`${base}/${px}px/${name}.png`, icon.legacy ? 'missing' : 'missing (run npm run build)');
    }
  }
  for (const dir of list(base)) {
    const px = Number(dir.match(/^(\d+)px$/)?.[1]);
    if (!sizes.includes(px)) { fail(`${base}/${dir}`, 'not a size of this style in src/config.mjs'); continue; }
    for (const f of list(`${base}/${dir}`)) {
      const where = `${base}/${dir}/${f}`;
      const icon = manifest[f.replace(/\.png$/, '')];
      if (!f.endsWith('.png') || !icon) { fail(where, 'not an icon in src/icons.json'); continue; }
      if (icon.legacy && !legacySizes.includes(px)) { fail(where, 'legacy icons exist only in the v1.0.0 style and sizes'); continue; }

      let img;
      try { img = PNG.sync.read(readFileSync(at(where))); } catch (e) { fail(where, `unreadable PNG: ${e.message}`); continue; }
      checked++;
      if (img.width !== px || img.height !== px) { fail(where, `is ${img.width}×${img.height}, expected ${px}×${px}`); continue; }
      const found = {};
      let blank = true;
      for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
        const r = Math.hypot(x - (px - 1) / 2, y - (px - 1) / 2);
        const alpha = img.data[(y * px + x) * 4 + 3];
        if (alpha >= 250) blank = false;
        const problem = pixelCheck(r, alpha, px, style, Math.min(x, px - 1 - x), Math.min(y, px - 1 - y));
        if (problem) found[problem] = (found[problem] ?? 0) + 1;
      }
      if (blank) fail(where, 'is blank');
      for (const [problem, count] of Object.entries(found)) fail(where, `${count} ${problem}`);
    }
  }
}

// --- Report ---------------------------------------------------------------
const legacy = Object.keys(manifest).length - active.length;
console.log(`${Object.keys(manifest).length} icons (${active.length} built, ${legacy} legacy), ${checked} PNGs checked`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n${problems.map(p => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('All checks passed.');
