// Readable on both white and dark backgrounds (contrast about 4:1 on each).
const GRAY = '#737b87';

// Icon styles. Each one is rendered to icons/<style>/<size>px/.
//
//   shape        'circle' (white glyph on a filled circle), 'rounded-square'
//                (the same on a square with rounded corners), 'circle-outline'
//                (ring and glyph in the icon's color, see-through elsewhere),
//                'circle-tint' (glyph in the icon's color on a pale circle)
//                or 'none' (just the glyph in the icon's color, always centered:
//                "offset" only balances a glyph inside a shape)
//   sizes        output sizes in px
//   legacySizes  sizes kept for legacy icons, which aren't rebuilt and exist
//                only where v1.0.0 shipped them. Leave out for newer styles.
//   glyphSize    default length of a glyph's longest side, in % of the icon.
//                Icons override it with "size" in src/icons.json and shift the
//                glyph with "offset": [x, y], also in % of the icon.
//   glyphScale   multiplies every glyph's size in this style (default 1)
//   glyphMax     largest glyph size after scaling, in % of the icon
//   color        one color for every icon, instead of each icon's own
//   stroke       ring thickness, in % of the icon (circle-outline only)
//   radius       corner radius, in % of the icon (rounded-square only)
//   tint         how much of the icon's color to mix into the white circle,
//                from 0 to 1 (circle-tint only)
//
// The demo lists styles in this order and opens on the first.
export const styles = {
  'round-flat-filled': {
    shape: 'circle',
    glyphSize: 48,
    sizes: [35, 40, 45, 50, 55, 60, 65, 96, 128, 256],
    legacySizes: [35, 40, 45, 50, 55, 60, 65],
  },
  'circle-outline-multicolor': {
    shape: 'circle-outline',
    glyphSize: 48,
    glyphScale: 0.95,
    stroke: 6,
    sizes: [50, 96, 128, 256],
  },
  'glyph-only-multicolor': {
    shape: 'none',
    glyphSize: 48,
    glyphScale: 1.75,
    glyphMax: 98,
    sizes: [50, 96, 128, 256],
  },
  'circle-tint-multicolor': {
    shape: 'circle-tint',
    glyphSize: 48,
    tint: 0.15,
    sizes: [50, 96, 128, 256],
  },
  'square-filled-multicolor': {
    shape: 'rounded-square',
    glyphSize: 48,
    glyphScale: 1.12,
    radius: 22,
    sizes: [50, 96, 128, 256],
  },
  'circle-filled-gray': {
    shape: 'circle',
    glyphSize: 48,
    color: GRAY,
    sizes: [50, 96, 128, 256],
  },
  'circle-filled-blue': {
    shape: 'circle',
    glyphSize: 48,
    color: '#3b86cc',
    sizes: [50, 96, 128, 256],
  },
  'glyph-only-gray': {
    shape: 'none',
    glyphSize: 48,
    glyphScale: 1.75,
    glyphMax: 98,
    color: GRAY,
    sizes: [50, 96, 128, 256],
  },
};
