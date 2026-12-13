// Build settings: output sizes (px) and icon styles.
export const sizes = [35, 40, 45, 50, 55, 60, 65, 128, 256];

// glyphSize is the default length of a glyph's longest side, in % of the icon.
// Icons override it with "size" in src/icons.json and shift it with
// "offset": [x, y], also in % of the icon.
export const styles = {
  'round-flat-filled': { shape: 'circle', glyphSize: 48 },
};
