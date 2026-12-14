// Read and write src/icons.json, keeping one line per icon.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const at = (...p) => join(ROOT, ...p);

const FILE = at('src/icons.json');
export const FIELD_ORDER = ['title', 'source', 'extract', 'color', 'fg', 'size', 'offset', 'legacy'];

export function readManifest() {
  return JSON.parse(readFileSync(FILE, 'utf8'));
}

// The canonical text of src/icons.json: sorted, one line per icon, fixed field order.
export function formatManifest(manifest) {
  const names = Object.keys(manifest).sort();
  const pad = Math.max(...names.map(n => n.length)) + 4;
  const lines = names.map(name => {
    const icon = manifest[name];
    const unknown = Object.keys(icon).filter(k => !FIELD_ORDER.includes(k));
    if (unknown.length) throw new Error(`${name}: unknown field(s) ${unknown.join(', ')}`);
    const body = FIELD_ORDER.filter(k => icon[k] !== undefined)
      .map(k => {
        const v = icon[k];
        const text = Array.isArray(v) ? `[${v.map(x => JSON.stringify(x)).join(', ')}]` : JSON.stringify(v);
        return `${JSON.stringify(k)}: ${text}`;
      })
      .join(', ');
    return `  ${(JSON.stringify(name) + ':').padEnd(pad)}{ ${body} }`;
  });
  return `{\n${lines.join(',\n')}\n}\n`;
}

export function writeManifest(manifest) {
  writeFileSync(FILE, formatManifest(manifest));
}

// Read the manifest, rewriting it in canonical format first if hand edits
// left it unsorted or misaligned.
export function tidyManifest() {
  const manifest = readManifest();
  const text = formatManifest(manifest);
  if (readFileSync(FILE, 'utf8') !== text) {
    writeFileSync(FILE, text);
    console.log('src/icons.json reformatted');
  }
  return readManifest();
}
