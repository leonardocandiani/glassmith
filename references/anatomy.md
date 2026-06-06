# Anatomy of a glass surface

A convincing glass element is layered. Each layer has one job. Bottom (back) to
top (front):

1. **Refraction / blur (backdrop).** Processes the pixels *behind* the element.
   In the crystalline base it's `backdrop-filter: blur() saturate()`. In liquid
   glass it's the `feDisplacementMap` bending the background. This layer has no
   pixels of its own — it steals and deforms the background.

2. **Tint / fill.** `background: rgb(... / a)` with low alpha. Gives the glass its
   color and keeps it visible over flat backgrounds. **Without tint, the glass
   collapses visually.** Light mode = white tint; dark mode = a darker, more
   opaque tint (a translucent *black* tint vanishes on dark backgrounds).

3. **Grain / noise (optional).** A faint noise overlay (`opacity` 0.02–0.05,
   `mix-blend-mode: overlay`) that breaks the plastic perfection of pure blur and
   reads as real material.

4. **Rim / border.** A thin, light edge — ideally a gradient, brighter at the
   top-left — simulating light catching the corner of the glass.

5. **Specular highlight.** The bright edge reflection. In glassmith's CSS this is
   an inset `box-shadow` (light on top, shadow on bottom). Aave runs it as a
   separate pass inside the SVG filter, keyed to a light angle.

6. **Depth / drop shadow.** An outer (non-inset) `box-shadow` that lifts the glass
   off the background.

In glassmith, layers 1/4/5 are split across the SVG filter (`liquid-glass.js`)
and the CSS (`.glass`). The `.glass` class alone already gives you 2 + 4 + 5 + 6
(tint, rim, specular and depth come built in); `.glass--refract` upgrades layer 1
to true refraction on Chromium.

> Architecture credit: Aave — *Building glass for the web*.
