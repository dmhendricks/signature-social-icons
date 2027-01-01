# E-mail Signature Social Icons

[![Example email with a portrait, contact details, and five social icons in the signature](.github/assets/signature-email-indigo-arrow.webp)](https://dmhendricks.github.io/signature-social-icons/signature-example.html)

Social media icons for e-mail signatures, rendered as PNGs from SVG sources and served free through the [jsDelivr](https://www.jsdelivr.com/?utm_source=github.com&utm_medium=campaign&utm_content=link&utm_campaign=dmhendricks%2Fsignature-social-icons) CDN. See them in use in this [example signature](https://dmhendricks.github.io/signature-social-icons/signature-example.html), or browse the full set in the [icon preview](https://dmhendricks.github.io/signature-social-icons/).

### 📌 Quick Start

View source on [signature-example.html](https://github.com/dmhendricks/signature-social-icons/blob/main/demo/signature-example.html), modify for your needs and paste it into your e-mail client's signature field.

### Usage Example

Example linking to Facebook icon via jsDelivr:

```html
<a href="https://facebook.com/">
  <img src="https://cdn.jsdelivr.net/gh/dmhendricks/signature-social-icons@2.0.0/icons/round-flat-filled/50px/facebook.png" alt="Facebook" title="Facebook" width="25" height="25" />
</a>
```

Find the icon you want in the [icon preview](https://dmhendricks.github.io/signature-social-icons/) and click it to copy its URL, then replace the social media link as desired.

Please **DO NOT** link to the file directly on GitHub. Please use a CDN, as shown above.

### Styles and sizes

| Style | Look | Sizes (px) |
| --- | --- | --- |
| `round-flat-filled` | White logo on a filled circle in the brand color | 35, 40, 45, 50, 55, 60, 65, 96, 128, 256 |
| `circle-outline-multicolor` | Ring and logo in the brand color, transparent background | 50, 96, 128, 256 |
| `glyph-only-multicolor` | Just the logo in the brand color, transparent background | 50, 96, 128, 256 |
| `circle-tint-multicolor` | Logo in the brand color on a pale circle of the same color | 50, 96, 128, 256 |
| `square-filled-multicolor` | White logo on a rounded square in the brand color | 50, 96, 128, 256 |
| `circle-filled-gray` | White logo on a gray circle | 50, 96, 128, 256 |
| `circle-filled-blue` | White logo on a blue circle | 50, 96, 128, 256 |
| `glyph-only-gray` | Just the logo in gray, transparent background | 50, 96, 128, 256 |

The style and size are both part of the URL: `icons/<style>/<size>px/<name>.png`. Pick a style in the [icon preview](https://dmhendricks.github.io/signature-social-icons/) to see every icon in it.

For sharp icons on high-DPI screens, use an image twice the size it's displayed at, as in the example above (50px shown at 25px).

### Versions

The `@2.0.0` in the example above pins the URL to that release. **Pinning a version is recommended.** A pinned URL always serves the same file, so a later release can't change how your icons look or break them by renaming or removing a file. See [Releases](https://github.com/dmhendricks/signature-social-icons/releases) for the available versions.

`@1.0.0` is the original icon set, before the icons were rebuilt from SVG.

URLs without the `@` and version also work. They serve the latest release, not `main`, so changes on `main` don't reach them until a new release is tagged. jsDelivr caches them for up to 7 days, so a new release can take a week to reach every signature.

### Discontinued services

Icons for services that have shut down or are rarely used (Vine, Google+, Delicious and others) are kept so existing signatures keep working, but they are no longer updated, are only available in `round-flat-filled` at 35–65px and aren't listed in the preview.

### Credits

- [Font Awesome Free](https://fontawesome.com) 7.3.1, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): 500px, amazon, blogger, calendar, call, codepen, comments, document, email, facebook, githubsponsors, kaggle, link, linkedin, linktree, mail, mobile, newsletter, pinterest, podcast, portfolio, reddit, search, shopify, skype, slack, sms, steam, store, twitter, vcard, venmo, video, windows, www, yahoo and zoom. The glyphs were recolored, resized and, in some styles, placed on a circle or square.
- [AI](https://thenounproject.com/icon/ai-7865720/) by Styfico from [Noun Project](https://thenounproject.com/), licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/): ai. The glyph was recolored, resized and, in some styles, placed on a circle or square.
- [Jam Icons](https://github.com/michaelampr/jam) by Michael Amprimo, licensed [MIT](https://opensource.org/license/mit): fiverr. The glyph was recolored, resized and, in some styles, placed on a circle or square.
- [Customer Service Headset](https://www.svgrepo.com/svg/146480/customer-service-headset) from [SVG Repo](https://www.svgrepo.com), [SVG Repo License](https://www.svgrepo.com/page/licensing/#SVG%20Repo): support. Attribution isn't required; credited as a courtesy.
- [MingCute](https://mingcute.com) (Kakao Talk), licensed [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0): kakaotalk. The K was placed in an outlined speech bubble, recolored, resized and, in some styles, placed on a circle or square.
- [Microsoft Teams](https://www.streamlinehq.com/icons/download/microsoft-teams--29335) from [Streamline](https://www.streamlinehq.com) (Bootstrap Icons set), used under Streamline's free license, which requires this link: teams. The glyph was recolored, resized and, in some styles, placed on a circle or square.
- [Simple Icons](https://simpleicons.org) 16.41.0, licensed [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): most other brand icons.

### Development

The PNGs are generated from the sources in `src/`. Requires Node.js 20 or later.

```bash
npm install
npm run import      # write normalized glyphs to src/svg/ from src/icons.json
npm run calibrate   # seed glyph size and position from the v1.0.0 icons
npm run build       # render every icon and size into icons/
npm run check       # validate the manifest, glyphs and PNGs
npm run site        # assemble the GitHub Pages demo in _site/
```

CI runs `npm run check` on every push and pull request, then rebuilds the icons and fails if any generated file differs from what's committed. On `main`, a passing run deploys the demo to [GitHub Pages](https://dmhendricks.github.io/signature-social-icons/).

- `src/icons.json` lists every icon: its glyph source, brand color, and glyph size and offset (in % of the icon).
- `src/svg/` holds the normalized glyphs, one single-color path per icon.
- `src/config.mjs` defines the styles: each one's shape, output sizes and default glyph size.

#### Adding an icon

1. Add a line anywhere in `src/icons.json` with a `title`, a `source` and a brand `color` (the scripts sort and align it). The source is one of:
   - `simple-icons/<slug>` or `fontawesome/<brands|solid>/<id>`, from the installed packages.
   - `custom`, for an SVG you supply as `src/incoming/<name>.svg`. By default the glyph is the white artwork on a colored shape; set `"extract": "all"` for a plain single-color mark, or `"extract": "holes"` for a mark cut out of a shape. Only the normalized glyph is committed, not the file in `src/incoming/`.
2. Run `npm run import -- <name>` to write the glyph to `src/svg/`.
3. Run `npm run build -- <name>` to render it in every style and size.
4. Open `demo/icons.html` and compare it with its neighbors. If it looks too big, small or off-center, set `size` (its longest side, in % of the icon) or `offset` (`[x, y]`, in %) and build again.
5. Run `npm run check`, then commit the manifest line, the glyph and the PNGs.

### License

This repository is licensed under [GPL-3.0](LICENSE). The Font Awesome and Noun Project glyphs it includes remain under their CC BY licenses (see [Credits](#credits)).

All product names, logos and brands are trademarks or registered trademarks of their respective owners. They are used here for identification only, and their use doesn't imply any affiliation with or endorsement by those owners. The license above doesn't grant any rights to these trademarks.
