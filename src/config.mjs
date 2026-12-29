// Icon styles. Each one is rendered to icons/<style>/<size>px/.
//
//   shape        'circle' (white glyph on a filled circle) or 'circle-outline'
//                (ring and glyph in the icon's color, see-through elsewhere)
//   sizes        output sizes in px
//   legacySizes  sizes kept for legacy icons, which aren't rebuilt and exist
//                only where v1.0.0 shipped them. Leave out for newer styles.
//   glyphSize    default length of a glyph's longest side, in % of the icon.
//                Icons override it with "size" in src/icons.json and shift the
//                glyph with "offset": [x, y], also in % of the icon.
//   glyphScale   multiplies every glyph's size in this style (default 1)
//   stroke       ring thickness, in % of the icon (circle-outline only)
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
};
