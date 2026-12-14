# E-mail Signature Social Icons

I needed a reliable place to store social media icons for my e-mail signature ([example](https://rawcdn.githack.com/dmhendricks/signature-social-icons/main/demo/signature-example.html)) and be linkable via free CDN ([jsDelivr](https://www.jsdelivr.com/?utm_source=github.com&utm_medium=campaign&utm_content=link&utm_campaign=dmhendricks%2Fsignature-social-icons)). The icons are generated from SVG sources (see [Credits](#credits)). Browse them all in the [icon preview](https://raw.githack.com/dmhendricks/signature-social-icons/main/demo/icons.html).

### Usage Example

Example linking to X (formerly Twitter) icon via jsDelivr:

```html
<a href="https://x.com/SpaceXAI">
  <img src="https://cdn.jsdelivr.net/gh/dmhendricks/signature-social-icons/icons/round-flat-filled/50px/x.png" alt="X" title="X" width="25" height="25" />
</a>
```

Replace the [icon name](https://github.com/dmhendricks/signature-social-icons/tree/main/icons/round-flat-filled/50px/) and social media link as desired.

Please **DO NOT** link to the file directly on GitHub. Please use a CDN, as shown above.

### Sizes

Icons are available at 35, 40, 45, 50, 55, 60, 65, 128 and 256px. For sharp icons on high-DPI screens, use an image twice the size it's displayed at, as in the example above (50px shown at 25px).

### Versions

URLs without a version, like the one above, always serve the latest release. To keep a specific look, pin a version:

```
https://cdn.jsdelivr.net/gh/dmhendricks/signature-social-icons@2.0.0/icons/round-flat-filled/50px/x.png
```

`@1.0.0` is the original icon set, before the icons were rebuilt from SVG.

### Discontinued services

Icons for services that have shut down or are rarely used (Vine, Google+, Delicious and others) are kept so existing signatures keep working, but they are no longer updated, are only available at 35–65px and aren't listed in the preview.

### Credits

- [Font Awesome Free](https://fontawesome.com) 7.3.1, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): amazon, blogger, call, comments, email, facebook, linkedin, mail, pinterest, reddit, search, skype, steam, store, twitter, windows, www and yahoo. The glyphs were recolored, resized and placed on a circle.
- [Simple Icons](https://simpleicons.org) 16.41.0, licensed [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): most other brand icons.
- The original round icon set by [Tom](http://tomswebspace.com/round-social-media-icons/?utm_source=github.com&utm_medium=campaign&utm_content=link&utm_campaign=dmhendricks%2Fsignature-social-icons), still used for the discontinued services above.

All brand names and logos are trademarks of their respective owners.

### Development

The PNGs are generated from the sources in `src/`. Requires Node.js 20 or later.

```bash
npm install
npm run import      # write normalized glyphs to src/svg/ from src/icons.json
npm run calibrate   # seed glyph size and position from the v1.0.0 icons
npm run build       # render every icon and size into icons/
npm run check       # validate the manifest, glyphs and PNGs
```

CI runs `npm run check` on every push and pull request, then rebuilds the icons and fails if any generated file differs from what's committed.

- `src/icons.json` lists every icon: its glyph source, background color, and glyph size and offset (in % of the icon).
- `src/svg/` holds the normalized glyphs, one single-color path per icon.
- `src/config.mjs` sets the output sizes and the default glyph size.
