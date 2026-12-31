// Compose a finished icon SVG from a manifest entry, its normalized glyph and
// a style. The canvas is 100×100, so 1 unit = 1% of the icon.
import { readFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { at } from './manifest.mjs';

const NS = 'http://www.w3.org/2000/svg';

// Icons contain no text, so skip resvg's system font scan (about 140ms per render).
export const RESVG_OPTIONS = { font: { loadSystemFonts: false } };
const round = n => Math.round(n * 1000) / 1000;

// Mix a #rrggbb color into white: 0 gives white, 1 the color itself.
const tinted = (hex, amount) => '#' + [1, 3, 5]
  .map(i => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * amount).toString(16).padStart(2, '0')).join('');

export function readGlyph(name) {
  const svg = readFileSync(at('src/svg', `${name}.svg`), 'utf8');
  const d = svg.match(/<path\b[^>]*\bd="([^"]+)"/)?.[1];
  if (!d) throw new Error(`${name}: no path in src/svg/${name}.svg`);
  const fillRule = svg.match(/fill-rule="(\w+)"/)?.[1] ?? 'nonzero';
  return { d, fillRule };
}

export function compose(icon, glyph, style) {
  const size = Math.min((icon.size ?? style.glyphSize) * (style.glyphScale ?? 1), style.glyphMax ?? 100);
  const [dx, dy] = (style.shape !== 'none' && icon.offset) || [0, 0];
  const k = size / 24;
  const tx = 50 + dx - 12 * k;
  const ty = 50 + dy - 12 * k;

  const color = style.color ?? icon.color;
  let shape, fill;
  if (style.shape === 'circle') {
    shape = `<circle cx="50" cy="50" r="50" fill="${color}"/>`;
    fill = icon.fg ?? '#fff';
  } else if (style.shape === 'rounded-square') {
    shape = `<rect width="100" height="100" rx="${style.radius}" fill="${color}"/>`;
    fill = icon.fg ?? '#fff';
  } else if (style.shape === 'circle-outline') {
    shape = `<circle cx="50" cy="50" r="${50 - style.stroke / 2}" fill="none" stroke="${color}" stroke-width="${style.stroke}"/>`;
    fill = color;
  } else if (style.shape === 'circle-tint') {
    shape = `<circle cx="50" cy="50" r="50" fill="${tinted(color, style.tint)}"/>`;
    fill = color;
  } else if (style.shape === 'none') {
    shape = '';
    fill = color;
  } else throw new Error(`unknown shape "${style.shape}"`);

  const rule = glyph.fillRule === 'nonzero' ? '' : ` fill-rule="${glyph.fillRule}"`;
  return `<svg xmlns="${NS}" viewBox="0 0 100 100">${shape}`
    + `<path transform="translate(${round(tx)} ${round(ty)}) scale(${round(k)})" fill="${fill}"${rule} d="${glyph.d}"/></svg>`;
}

export function renderPng(svg, px) {
  return new Resvg(svg, { ...RESVG_OPTIONS, fitTo: { mode: 'width', value: px } }).render().asPng();
}
