// Cleanup for the normalized glyphs in src/svg/: one single-color path on a
// 24×24 viewBox. Colors are applied at build time, so fill, stroke and style
// are stripped. fill-rule is kept because it decides which areas are holes.
export default {
  multipass: true,
  floatPrecision: 3,
  plugins: [
    'preset-default',
    'removeDimensions',
    'removeTitle',
    'removeXlink',
    {
      name: 'removeAttrs',
      params: {
        attrs: [
          'class', 'id', 'data-name', 'fill', 'stroke', 'style', 'clip-rule',
          'shape-rendering', 'text-rendering', 'image-rendering',
        ],
      },
    },
  ],
};
