<!-- readme-padrao:header -->
<!-- Banner -->
<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:1a1a2e,100:00d9ff&height=200&section=header&text=glassmith&fontSize=54&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Forge%20real%20glass%20for%20the%20web&descAlignY=58&descSize=16" alt="glassmith" width="100%" />
</div>

<!-- Typing -->
<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=21&duration=2800&pause=900&color=00d9ff&center=true&vCenter=true&width=840&lines=Forge+real+glass+for+the+web;Optical+refraction%2C+not+just+blur+and+transparency;Chromatic+aberration+and+specular+highlights;Honest+fallbacks%3A+Chromium+refracts%2C+the+rest+stays+crystalline" alt="Forge real glass for the web" />
</div>

<div align="center">

  <br>
  <img src="assets/hero.gif" alt="glassmith: a liquid glass lens refracting the background" width="300" />
  <br><br>

  <p><strong>Optical refraction, chromatic aberration and specular highlights, with honest cross-browser fallbacks.</strong></p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-00d9ff?style=for-the-badge" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/dependencies-zero-00d9ff?style=for-the-badge" alt="dependencies: zero" />
    <img src="https://img.shields.io/badge/works%20with-HTML%2C%20React%2C%20Vue-1a1a2e?style=for-the-badge" alt="works with: HTML, React, Vue" />
    <a href="https://github.com/leonardocandiani/glassmith/pulls"><img src="https://img.shields.io/badge/PRs-welcome-1a1a2e?style=for-the-badge" alt="PRs: welcome" /></a>
  </p>

  <p>
    <a href="#the-honest-part-first">The honest part first</a> •
    <a href="#quick-start">Quick start</a> •
    <a href="#see-it">See it</a> •
    <a href="#classes">Classes</a> •
    <a href="#tokens">Tokens</a> •
    <a href="#javascript-api">JavaScript API</a> •
    <a href="#accessibility">Accessibility</a> •
    <a href="#license">License</a>
  </p>
</div>

<br>

> **glassmith** gives you two layers: a crystalline base (blur, saturate, tint, lit rim) that works in every browser, and true SVG-displacement refraction on top where the engine supports it. Mark an element `.glass--refract` and ship it everywhere.

## What it is

```yaml
product:    CSS + tiny JS library for real glass surfaces on the web
base:       crystalline layer: blur + saturate + tint + lit rim, every browser
refraction: feDisplacementMap lens distortion via backdrop-filter: url(), Chromium only
fallback:   Safari and Firefox silently keep the crystalline base, by design
usage:      two stylesheets + refractAll(), or data-glassmith-auto on the script tag
frameworks: plain HTML, React, Vue; no build step, no dependencies
credits:    technique from Apple's Liquid Glass and Aave's design system write-up
license:    MIT
```

<!-- /readme-padrao:header -->

Most "glassmorphism" is a blur and some transparency. Real glass *refracts*: it
bends the light passing through it. glassmith gives you both: a universal
crystalline base that works everywhere, and **true optical refraction** layered
on top, using the SVG displacement technique behind Apple's Liquid Glass and
[Aave's design system](https://aave.com/design/building-glass-for-the-web).

No build step. No dependencies. Works with plain HTML, React, or Vue.

![glassmith showcase](assets/showcase.png)

---

## The honest part first

There are two layers, with very different browser support. glassmith ships both
and degrades gracefully, so you never promise an effect you can't deliver.

| Layer | What it does | Where it works |
| --- | --- | --- |
| **Crystalline base** (`blur` + `saturate` + tint + lit rim) | See-through glass, not a heavy frost | **Everywhere** (Chrome, Edge, Safari, Firefox) |
| **Refraction** (`feDisplacementMap` lens distortion) | Bends the background like real glass | **Chromium only** (Chrome, Edge, Brave, Arc, Opera) |

`backdrop-filter: url(#svgFilter)` is ignored by Safari and Firefox
([WebKit bug #245510](https://bugs.webkit.org/show_bug.cgi?id=245510), still open).
On those browsers glassmith **silently skips refraction and keeps the crystalline
base** (by design). Anything you mark with `.glass--refract` is safe to ship
everywhere; the refraction is pure progressive enhancement.

![refraction close-up](assets/refraction.png)

---

## Quick start

### Plain HTML / CSS

```html
<link rel="stylesheet" href="src/glass-tokens.css" />
<link rel="stylesheet" href="src/glass.css" />

<div class="glass glass--card glass--refract" data-glass-scale="50">
  Real glass.
</div>

<script type="module">
  import { refractAll } from "./src/liquid-glass.js";
  refractAll(); // activates refraction on every .glass--refract (Chromium)
</script>
```

Or let it auto-init: add `data-glassmith-auto` to the script tag and skip the
boot code:

```html
<script type="module" src="src/liquid-glass.js" data-glassmith-auto></script>
```

### React

```tsx
import { Glass } from "glassmith/react";
import "glassmith/tokens";
import "glassmith/css";

<Glass variant="card" refract scale={50}>
  Real glass.
</Glass>;
```

### Vue

```vue
<script setup>
import Glass from "glassmith/vue";
import "glassmith/tokens";
import "glassmith/css";
</script>

<template>
  <Glass variant="card" refract :scale="50">Real glass.</Glass>
</template>
```

---

## See it

Open the self-contained showcase, it works from anywhere, even offline:

```bash
# any of these work:
open index.html                 # double-click also fine
python3 -m http.server          # then open http://localhost:8000
```

`index.html` inlines everything, so there are no relative-path or CORS gotchas.
`examples/index.html` is the same demo wired up the "real" way (importing from
`src/`); serve it from the repo root.

---

## Classes

Compose them on any element.

| Class | Effect |
| --- | --- |
| `.glass` | The base crystalline surface: tint, blur, lit rim (required) |
| `.glass--grain` | Faint material noise overlay |
| `.glass--refract` | Opt in to real refraction (Chromium) |
| `.glass--thin` / `.glass--thick` | Lighter / heavier diffusion |
| `.glass--card` / `.glass--bar` / `.glass--pill` | Shape presets |

Per-element refraction overrides via data attributes:
`data-glass-scale`, `data-glass-chroma`, `data-glass-curvature`.

## Tokens

Re-theme the whole system by overriding CSS custom properties, never by editing
classes. Dark mode is automatic (`prefers-color-scheme`) and overridable with
`data-glass-theme="light|dark"`.

```css
:root {
  --glass-blur: 2px;               /* crystalline; raise it for a frostier look */
  --glass-saturate: 160%;
  --glass-tint: 255 255 255;       /* RGB channels, alpha composed separately */
  --glass-tint-alpha: 0.1;
  --glass-border-color: rgb(255 255 255 / 0.5);
  --glass-radius: 24px;
  --glass-refract-scale: 55;       /* max displacement in px */
  --glass-chroma: 3;               /* chromatic split in px, 0 to disable */
}
```

Full list in [`src/glass-tokens.css`](src/glass-tokens.css).

## JavaScript API

```js
import { refract, refractAll, clearRefraction, supportsRefraction } from "glassmith";

supportsRefraction();              // true on Chromium, false elsewhere
refract(el, { scale, chroma, curvature, blur, glow });  // one element
refractAll(".glass--refract");     // all matching, kept in sync on resize
clearRefraction(el);               // revert to crystalline base
```

## Accessibility

glassmith respects the system preferences that exist precisely because
transparency hurts some users:

- `prefers-reduced-transparency` → falls back to a solid, high-contrast surface
- `prefers-contrast: more` → firmer tint and rim
- `prefers-reduced-motion` → no liquid animation

Glass is decorative. Don't put information behind transparency alone, and check
text contrast against the worst-case background. See
[`references/accessibility.md`](references/accessibility.md).

---

## How it works

A per-element displacement map encodes a refraction vector field (R = horizontal,
G = vertical) that is flat in the center and curves toward the edges, like a real
lens. An SVG `<feDisplacementMap>` reads it and bends the pixels behind the glass.
Chromatic aberration runs three displacement passes (one per color channel) at
slightly different strengths, the way thick glass splits light.

Deep dives:

- [`references/anatomy.md`](references/anatomy.md): the layers of a glass surface
- [`references/recipes.md`](references/recipes.md): copy-paste CSS recipes
- [`references/svg-refraction.md`](references/svg-refraction.md): the displacement technique
- [`references/performance.md`](references/performance.md): keeping it fast
- [`references/accessibility.md`](references/accessibility.md): inclusive glass
- [`references/browser-support.md`](references/browser-support.md): the full matrix

---

## Credits

The refraction technique is documented by **Aave** in
[Building glass for the web](https://aave.com/design/building-glass-for-the-web):
the optics, the displacement-field math, and the layered architecture all come
from their write-up. glassmith is an independent, open-source implementation of
those ideas, and also draws on the open-source community work of
[kube.io](https://kube.io/blog/liquid-glass-css-svg/) and
[rizroze/liquid-glass](https://github.com/rizroze/liquid-glass).

If you use glassmith, a nod to Aave's original article is the right thing to do.

## License

[MIT](LICENSE) © Leonardo Candiani Lima

<!-- readme-padrao:footer -->
<br>

---

<div align="center">
  <p><strong>Built by <a href="https://github.com/leonardocandiani">Leonardo Candiani</a></strong> · More projects at <a href="https://github.com/leonardocandiani?tab=repositories">github.com/leonardocandiani</a></p>
  <p>Leonardo Candiani builds AI agents that talk, decide and close deals. Cofounder of SixQuasar, operating Proteauto, SegSmart and IACall end to end.</p>
  <a href="https://leonardocandiani.com.br">
    <img src="https://img.shields.io/badge/-Website-0d1117?style=for-the-badge&logo=safari&logoColor=00d9ff" alt="Website" />
  </a>
  <a href="https://github.com/leonardocandiani">
    <img src="https://img.shields.io/badge/-GitHub-0d1117?style=for-the-badge&logo=github&logoColor=00d9ff" alt="GitHub" />
  </a>
  <a href="https://instagram.com/leonardocandiani">
    <img src="https://img.shields.io/badge/-Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" />
  </a>
  <a href="https://youtube.com/@oleonardocandiani">
    <img src="https://img.shields.io/badge/-YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube" />
  </a>
</div>

<br>

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:00d9ff,50:1a1a2e,100:0d1117&height=120&section=footer&text=Thanks%20for%20stopping%20by&fontSize=18&fontColor=ffffff&fontAlignY=72" alt="Thanks for stopping by" width="100%" />
</div>
<!-- /readme-padrao:footer -->
