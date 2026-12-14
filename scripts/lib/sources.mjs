// Where each icon's glyph comes from, given its "source" in src/icons.json:
//   simple-icons/<slug>               node_modules/simple-icons
//   fontawesome/<brands|solid>/<id>   node_modules/@fortawesome/fontawesome-free
//   custom                            src/incoming/<name>.svg (raw, not committed)
import { readFileSync } from 'node:fs';
import { at } from './manifest.mjs';

const version = p => JSON.parse(readFileSync(at(p), 'utf8')).version;
let versions;

export function resolveSource(name, source) {
  if (source === 'custom') {
    return { file: at('src/incoming', `${name}.svg`), extract: 'white', custom: true };
  }
  versions ??= {
    'simple-icons': version('node_modules/simple-icons/package.json'),
    fontawesome: version('node_modules/@fortawesome/fontawesome-free/package.json'),
  };
  const [set, ...rest] = source.split('/');
  const id = rest.join('/');
  if (set === 'simple-icons' && id) {
    return {
      file: at('node_modules/simple-icons/icons', `${id}.svg`),
      extract: 'all',
      comment: `Simple Icons ${versions[set]} (${id}), CC0 1.0`,
    };
  }
  if (set === 'fontawesome' && /^(brands|solid|regular)\/[\w-]+$/.test(id)) {
    return {
      file: at('node_modules/@fortawesome/fontawesome-free/svgs', `${id}.svg`),
      extract: 'all',
      comment: `Font Awesome Free ${versions[set]} (${id}), CC BY 4.0, https://fontawesome.com/license/free`,
    };
  }
  throw new Error(`unknown source "${source}"`);
}
