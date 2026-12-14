// Assemble the GitHub Pages site in _site/ from demo/ and the committed PNGs.
//
// Usage:
//   npm run site
//
// _site/index.html is demo/icons.html with its image path pointed at the
// copied PNGs. Only non-legacy icons are copied: legacy icons stay in the
// repo and on the CDN for existing signatures but aren't offered to new users.
// Run npm run build first if the PNGs may be out of date.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { at, readManifest } from './lib/manifest.mjs';
import { sizes, styles } from '../src/config.mjs';

const out = at('_site');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);

const LOCAL = "const LOCAL = '../icons/round-flat-filled/';";
const page = readFileSync(at('demo/icons.html'), 'utf8');
if (page.split(LOCAL).length !== 2) throw new Error(`demo/icons.html must contain exactly one line: ${LOCAL}`);
writeFileSync(join(out, 'index.html'), page.replace(LOCAL, "const LOCAL = 'icons/round-flat-filled/';"));
copyFileSync(at('demo/icons-data.js'), join(out, 'icons-data.js'));
copyFileSync(at('demo/signature-example.html'), join(out, 'signature-example.html'));

let copied = 0;
const names = Object.entries(readManifest()).filter(([, i]) => !i.legacy).map(([name]) => name);
for (const style of Object.keys(styles)) {
  for (const px of sizes) {
    const dir = join(out, 'icons', style, `${px}px`);
    mkdirSync(dir, { recursive: true });
    for (const name of names) {
      copyFileSync(at('icons', style, `${px}px`, `${name}.png`), join(dir, `${name}.png`));
      copied++;
    }
  }
}
console.log(`_site/: index.html, signature-example.html and ${copied} PNGs (${names.length} icons)`);
