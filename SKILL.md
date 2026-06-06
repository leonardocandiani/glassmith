---
name: glassmith
description: "Apply real glass/glassmorphism to any web UI — optical refraction (Aave/Apple Liquid Glass style), specular rim light, chromatic aberration, with honest cross-browser fallbacks. Use when the user asks for glass, glassmorphism, liquid glass, frosted UI, blurred translucent panels, navbars/cards/modals over rich backgrounds, or a 'glassy' look on any platform (HTML/CSS, React, Vue, Tailwind)."
license: Complete terms in LICENSE
---

# glassmith — real glass for the web

Build glass surfaces that **refract** (bend the background like a lens), not just
blur. This skill productizes the technique from
[Aave's "Building glass for the web"](https://aave.com/design/building-glass-for-the-web).

## The one rule you must not break

There are two layers with different browser support. Never promise refraction you
can't deliver.

- **Crystalline base** (`backdrop-filter: blur() saturate()` + tint + rim + shadow) —
  works in **every** modern browser. This is the default. It's see-through, not a
  heavy frost.
- **Refraction** (`backdrop-filter: url(#svgFilter)` with `feDisplacementMap`) —
  **Chromium only**. Safari and Firefox ignore it (WebKit bug #245510). glassmith
  detects this and silently keeps the crystalline base elsewhere.

So: always ship the crystalline base; treat refraction as progressive enhancement.
When a user reports "the glass doesn't bend" on Safari/Firefox, that is expected —
explain the fallback, don't try to force it (the only real fix is a WebGL path,
which is out of scope here).

## How to apply it

1. **Bring in the system.** Copy `src/glass-tokens.css`, `src/glass.css` and
   `src/liquid-glass.js` into the project (or `npm i glassmith`). For React/Vue,
   use the wrappers in `components/`.

2. **Mark up surfaces** with composable classes:
   - `.glass` (required base) is the foundation — it already carries the tint,
     blur, lit rim and depth shadow.
   - Add `.glass--refract` to opt a surface into real refraction.
   - Shape with `.glass--card` / `.glass--bar` / `.glass--pill`.
   - Tune density with `.glass--thin` / `.glass--thick`, grain with `.glass--grain`.

3. **Activate refraction** once the DOM is ready:
   ```js
   import { refractAll } from "glassmith";
   refractAll(); // no-op on non-Chromium, crystalline base remains
   ```
   Or add `data-glassmith-auto` to the `liquid-glass.js` script tag.

4. **Theme with tokens, not edits.** Override CSS custom properties
   (`--glass-blur`, `--glass-tint`, `--glass-refract-scale`, `--glass-chroma`, …).
   Dark mode is automatic via `prefers-color-scheme`; force it with
   `data-glass-theme="light|dark"`.

5. **Put glass over something busy.** Glass over a flat color shows almost nothing.
   Refraction needs a background with color and sharp edges to bend. If the design
   has a plain background, the crystalline base is the honest choice — say so.

## Per-surface tuning

Use data attributes for one-off overrides without touching tokens:
`data-glass-scale` (px of displacement), `data-glass-chroma` (px of channel split),
`data-glass-curvature` (rim concentration). Small UI (pills) wants low scale (~30);
large hero panels can take 60–80.

## Detail on demand

Read these only when the task needs the detail — keep context lean otherwise:

- `references/anatomy.md` — the stacked layers that make a surface read as glass
- `references/recipes.md` — ready CSS for the crystalline base, dark mode, rim, grain
- `references/svg-refraction.md` — the displacement-map technique and parameters
- `references/performance.md` — why backdrop-filter is costly and how to keep 60fps
- `references/accessibility.md` — reduced-transparency/motion/contrast handling
- `references/browser-support.md` — the full support matrix and fallback strategy

## Before you call it done

- [ ] Crystalline base present on every glass surface (works without JS / off-Chromium)
- [ ] `.glass--refract` only where a busy background makes it worth it
- [ ] Tint **and** rim present — removing either collapses the effect
- [ ] Dark mode checked (black translucent tint disappears on dark backgrounds —
      use the dark tokens, which switch to an opaque dark tint + white rim)
- [ ] Text contrast verified against the worst-case background (WCAG: 4.5:1 body)
- [ ] `prefers-reduced-transparency` / `prefers-reduced-motion` respected
- [ ] Verified in the browser, not just in code — open it and look
