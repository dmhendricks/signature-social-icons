// Match glyph size and position to the v1.0.0 icons.
//
// Measures the glyph's bounding box in each icon's 65px PNG at the v1.0.0 tag
// and writes "size" and "offset" to src/icons.json, so the new render puts the
// glyph in the same place at the same visual size. When a logo was redesigned
// and its proportions changed, the new glyph is matched by bounding-box area.
//
// Usage:
//   npm run calibrate                 icons that have no "size" yet
//   npm run calibrate -- x gab        these icons, overwriting
//   npm run calibrate -- --force      all icons, overwriting
//   npm run calibrate -- --check      compare current renders to v1.0.0, change nothing
import { execFileSync } from 'node:child_process';
import { PNG } from 'pngjs';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { ROOT, at, readManifest, writeManifest } from './lib/manifest.mjs';
import { readGlyph, compose, renderPng, RESVG_OPTIONS } from './lib/compose.mjs';
import { styles } from '../src/config.mjs';

const REF_TAG = 'v1.0.0';
const REF_PX = 65;
const STYLE = 'round-flat-filled';
const round1 = n => Math.round(n * 10) / 10 || 0;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map(c => c + c).join('') : h;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
}

// Bounding box of the glyph in a flat icon PNG: the background is the most
// common opaque color, and a pixel belongs to the glyph when it has moved more
// than halfway from the background toward the glyph color.
function measure(buf, fg = '#fff') {
  const { width, height, data } = PNG.sync.read(buf);
  const counts = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 250) continue;
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const bgKey = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  const bg = [bgKey >> 16, (bgKey >> 8) & 255, bgKey & 255];
  const target = hexToRgb(fg);
  const dir = target.map((t, c) => t - bg[c]);
  const den = dir.reduce((s, v) => s + v * v, 0);
  if (den < 900) throw new Error('glyph and background colors are too close to measure');

  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 250) continue;
      const t = ((data[i] - bg[0]) * dir[0] + (data[i + 1] - bg[1]) * dir[1] + (data[i + 2] - bg[2]) * dir[2]) / den;
      if (t > 0.5) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    }
  }
  if (x1 < 0) throw new Error('no glyph pixels found');
  return { size: width, w: x1 + 1 - x0, h: y1 + 1 - y0, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2 };
}

function reference(name) {
  try {
    return execFileSync('git', ['show', `${REF_TAG}:icons/${STYLE}/${REF_PX}px/${name}.png`],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 20 });
  } catch {
    return null;
  }
}

const args = process.argv.slice(2);
const force = args.includes('--force');
const check = args.includes('--check');
const named = args.filter(a => !a.startsWith('--'));

const manifest = readManifest();
for (const n of named) if (!manifest[n]) throw new Error(`"${n}" is not in src/icons.json`);
const style = styles[STYLE];

const report = [];
let changed = 0;
for (const [name, icon] of Object.entries(manifest)) {
  if (icon.legacy || (named.length && !named.includes(name))) continue;
  const ref = reference(name);
  if (!ref) { if (named.includes(name)) console.warn(`${name}: not in ${REF_TAG}, skipped`); continue; }
  const old = measure(ref);

  if (check) {
    const now = measure(renderPng(compose(icon, readGlyph(name), style), REF_PX), icon.fg);
    report.push({ name, dw: now.w - old.w, dh: now.h - old.h, dx: now.cx - old.cx, dy: now.cy - old.cy });
    continue;
  }
  if (icon.size !== undefined && !force && !named.length) continue;

  // Glyph proportions in its normalized 24×24 box (longest side = 24).
  const box = new Resvg(readFileSync(at('src/svg', `${name}.svg`), 'utf8'), RESVG_OPTIONS).getBBox();
  const pxPerUnit = Math.sqrt((old.w * old.h) / (box.width * box.height));
  icon.size = round1((24 * pxPerUnit / old.size) * 100);
  const offset = [round1((old.cx - old.size / 2) / old.size * 100), round1((old.cy - old.size / 2) / old.size * 100)];
  if (offset[0] || offset[1]) icon.offset = offset; else delete icon.offset;
  changed++;
}

if (check) {
  const fmt = v => (v > 0 ? '+' : '') + v.toFixed(1);
  report.sort((a, b) => Math.max(Math.abs(b.dw), Math.abs(b.dh), Math.abs(b.dx), Math.abs(b.dy))
    - Math.max(Math.abs(a.dw), Math.abs(a.dh), Math.abs(a.dx), Math.abs(a.dy)));
  console.log(`Difference from ${REF_TAG} at ${REF_PX}px (px): width height x y`);
  for (const r of report) console.log(`  ${r.name.padEnd(12)} ${fmt(r.dw).padStart(5)} ${fmt(r.dh).padStart(5)} ${fmt(r.dx).padStart(5)} ${fmt(r.dy).padStart(5)}`);
} else {
  writeManifest(manifest);
  console.log(`${changed} icon(s) calibrated`);
}
