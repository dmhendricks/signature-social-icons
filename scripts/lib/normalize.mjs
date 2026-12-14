// Turn a raw SVG (Simple Icons, Font Awesome, or an Illustrator export) into a
// normalized glyph: one path on a 24×24 viewBox, fitted so its longest side
// spans the full 24 units, centered, with no colors.
import { optimize } from 'svgo';
import { Resvg } from '@resvg/resvg-js';
import svgoConfig from '../../svgo.config.mjs';
import { RESVG_OPTIONS } from './compose.mjs';

const SIZE = 24;
const WHITE = new Set(['#fff', '#ffffff', 'white']);
const NS = 'http://www.w3.org/2000/svg';

// Flatten an SVG to its filled paths, with inherited fill and fill-rule
// resolved, transforms applied and path commands absolute.
function flatten(svg) {
  const { data } = optimize(svg, {
    multipass: true,
    plugins: [{
      name: 'preset-default',
      params: {
        overrides: {
          convertShapeToPath: { convertArcs: true },
          convertPathData: { forceAbsolutePath: true },
        },
      },
    }, 'convertStyleToAttrs', 'removeTitle'],
  });

  const viewBox = data.match(/<svg[^>]*\bviewBox="([^"]+)"/)?.[1];
  if (!viewBox) throw new Error('no viewBox');

  const paths = [];
  const stack = [{ fill: '#000', fillRule: 'nonzero' }];
  for (const [, close, tag, attrText, selfClose] of data.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (close) { stack.pop(); continue; }
    const attrs = Object.fromEntries([...attrText.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
    if (attrs.transform) throw new Error(`unapplied transform on <${tag}>`);
    if (!['svg', 'g', 'path'].includes(tag)) throw new Error(`unsupported element <${tag}>: outline it first`);
    const ctx = {
      fill: (attrs.fill ?? stack.at(-1).fill).toLowerCase(),
      fillRule: attrs['fill-rule'] ?? stack.at(-1).fillRule,
    };
    if (tag === 'path' && ctx.fill !== 'none') paths.push({ d: attrs.d, ...ctx });
    if (!selfClose) stack.push(ctx);
  }
  return { viewBox, paths };
}

function bbox(viewBox, d, fillRule = 'nonzero') {
  const box = new Resvg(`<svg xmlns="${NS}" viewBox="${viewBox}"><path fill-rule="${fillRule}" d="${d}"/></svg>`, RESVG_OPTIONS).getBBox();
  if (!box) throw new Error('empty glyph');
  return box;
}

// Pick the glyph out of the flattened paths.
//   all   - every path (Simple Icons, Font Awesome)
//   white - only white-filled paths (logo drawn in white on a colored shape)
//   holes - the cut-outs of a single shape (logo knocked out of a circle):
//           drop the outermost subpath, keep the rest
function select({ viewBox, paths }, mode) {
  let picked;
  if (mode === 'all') picked = paths;
  else if (mode === 'white') picked = paths.filter(p => WHITE.has(p.fill));
  else if (mode === 'holes') {
    if (paths.length !== 1) throw new Error(`extract "holes" needs exactly one path, found ${paths.length}`);
    const subpaths = paths[0].d.split(/(?=M)/);
    if (subpaths.length < 2) throw new Error('extract "holes": shape has no cut-outs');
    const areas = subpaths.map(s => { const b = bbox(viewBox, s); return b.width * b.height; });
    subpaths.splice(areas.indexOf(Math.max(...areas)), 1);
    return { d: subpaths.join(''), fillRule: 'evenodd' };
  } else throw new Error(`unknown extract mode "${mode}"`);

  if (!picked.length) throw new Error(`extract "${mode}": no matching paths`);
  const rules = new Set(picked.map(p => p.fillRule));
  if (rules.size > 1) throw new Error('selected paths mix fill rules');
  return { d: picked.map(p => p.d).join(''), fillRule: [...rules][0] };
}

/**
 * @param {string} svg      raw SVG source
 * @param {object} options
 * @param {'all'|'white'|'holes'} options.extract  how to find the glyph
 * @param {string} [options.comment]  preserved provenance comment
 * @returns {string} normalized SVG
 */
export function normalize(svg, { extract, comment }) {
  const flat = flatten(svg);
  const { d, fillRule } = select(flat, extract);

  const box = bbox(flat.viewBox, d, fillRule);
  const s = SIZE / Math.max(box.width, box.height);
  const tx = (SIZE - box.width * s) / 2 - box.x * s;
  const ty = (SIZE - box.height * s) / 2 - box.y * s;

  const note = comment ? `<!--! ${comment} -->` : '';
  const fitted = `<svg xmlns="${NS}" viewBox="0 0 ${SIZE} ${SIZE}">${note}`
    + `<path transform="matrix(${s} 0 0 ${s} ${tx} ${ty})" fill-rule="${fillRule}" d="${d}"/></svg>`;
  const out = optimize(fitted, svgoConfig).data;

  validateGlyph(out);
  return out + '\n';
}

/**
 * Throw unless svg is a normalized glyph: a 24×24 viewBox holding exactly one
 * transform-free, uncolored path whose longest side fills the box, centered.
 */
export function validateGlyph(svg) {
  if (!/<svg\b[^>]*\bviewBox="0 0 24 24"/.test(svg)) throw new Error('viewBox is not "0 0 24 24"');
  const pathCount = (svg.match(/<path\b/g) || []).length;
  if (pathCount !== 1) throw new Error(`expected 1 path, got ${pathCount}`);
  if (/<(?!svg\b|path\b|\/|!--)/.test(svg)) throw new Error('contains elements other than <svg> and <path>');
  if (/transform=/.test(svg)) throw new Error('transform was not applied to the path');
  if (/\b(fill|stroke|style|class)=/.test(svg)) throw new Error('has fill, stroke, style or class attributes');
  const box = new Resvg(svg, RESVG_OPTIONS).getBBox();
  if (!box) throw new Error('empty glyph');
  const long = Math.max(box.width, box.height);
  if (Math.abs(long - SIZE) > 0.1) throw new Error(`glyph is ${long.toFixed(2)} units, expected ${SIZE}`);
  const cx = box.x + box.width / 2 - SIZE / 2, cy = box.y + box.height / 2 - SIZE / 2;
  if (Math.abs(cx) > 0.1 || Math.abs(cy) > 0.1) throw new Error(`glyph is off center by (${cx.toFixed(2)}, ${cy.toFixed(2)})`);
}
