# Browser support

## Crystalline base — `backdrop-filter: blur() saturate()`

| Browser | Support | Note |
| --- | --- | --- |
| Chrome / Edge | 76+ / 17+ | no prefix |
| Safari (desktop + iOS) | 9+ | **needs `-webkit-backdrop-filter`** |
| Firefox | 103+ | no prefix |

~95% global coverage. Safe to ship as the baseline. glassmith always emits the
`-webkit-` prefix.

## Refraction — `backdrop-filter: url(#svgFilter)` with `feDisplacementMap`

| Browser | Refraction over the backdrop |
| --- | --- |
| Chrome / Edge / Brave / Arc / Opera | **Yes** |
| Safari / iOS | **No** — [WebKit #245510](https://bugs.webkit.org/show_bug.cgi?id=245510), open |
| Firefox | **No** — ignores SVG filters in backdrop-filter |

**Refraction of the background is Chromium-only.** This is not a glassmith
limitation; it's the browsers. There is no CSS workaround.

## glassmith's strategy

1. **Baseline:** crystalline glass via `glass.css` — everywhere.
2. **Enhancement:** `liquid-glass.js` detects the engine (`@supports` lies about
   Safari, so it sniffs the engine via `userAgentData`/UA) and only activates
   `backdrop-filter: url(...)` on Chromium.
3. **Elsewhere:** the `.glass--refract` class is inert and you keep the crystalline
   base. Nothing breaks, nothing is promised that can't be delivered.

If you truly need refraction on Safari (e.g. over video), the only path is a WebGL
shader fed the same displacement map — what Aave does. That's out of scope for
glassmith today.
