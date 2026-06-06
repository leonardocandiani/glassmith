# The refraction technique (Chromium only)

Real refraction bends the pixels behind the glass with an SVG
`<feDisplacementMap>`. This is what `liquid-glass.js` builds at runtime.

**Support:** `backdrop-filter: url(#svgFilter)` works only on Chromium. Safari
and Firefox ignore it ([WebKit #245510](https://bugs.webkit.org/show_bug.cgi?id=245510)).
Always keep the crystalline base underneath.

## The displacement map

A small image where the **R channel encodes horizontal displacement**, the
**G channel encodes vertical** displacement, and the **B channel carries a
specular height** for the highlight pass. `128` (mid-gray) means "no
displacement". glassmith generates it on a `<canvas>` per element:

- Neutral gray in the center = no distortion there.
- Toward the edges, displacement ramps up so the glass curves at the rim like a
  real lens. glassmith uses a **separable field**: each axis displaces toward its
  own edge independently, with `|axis|^curvature` controlling how tightly the bend
  hugs the rim. Each axis's sign flip sits exactly where that axis's displacement
  is zero, so the map is seamless in any shape — a long pill or a wide card alike.
  (A surface-normal field from an SDF tears a rectangle along its medial axis; the
  separable field doesn't.)

Encoding a vector (dx, dy in −1..1) plus specular into a pixel:

```js
pixel.r = 128 + dx * 127;    // X displacement
pixel.g = 128 + dy * 127;    // Y displacement
pixel.b = 128 + spec * 127;  // specular height on the lit rim
pixel.a = 255;
```

## The filter

```html
<filter id="glass" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
        x="-M" y="-M" width="W+2M" height="H+2M"
        color-interpolation-filters="sRGB">
  <!-- neutral grey base, then the generated map composited over it (Aave structure):
       pixels outside the map stay neutral (no displacement), never transparent. -->
  <feFlood flood-color="rgb(128,128,128)" result="mapBg" />
  <feImage href="<map-data-url>" x="0" y="0" width="W" height="H"
           preserveAspectRatio="none" result="rawMap" />
  <feComposite in="rawMap" in2="mapBg" operator="over" result="map" />

  <feDisplacementMap in="SourceGraphic" in2="map" scale="55"
                     xChannelSelector="R" yChannelSelector="G" />
</filter>
```

```css
.glass--refract { backdrop-filter: url(#glass) saturate(160%); }
```

- `scale` = maximum displacement in px. Higher = more bend.
- `xChannelSelector="R"`, `yChannelSelector="G"` are fixed by the map encoding.
- The map must match the element's size, or the distortion is offset/clipped.
  glassmith re-generates it on resize.
- The filter region is padded by a margin `M` so strong displacement near the
  edges isn't clipped.

## Chromatic aberration

Real thick glass splits colors at the edges. glassmith runs three displacement
passes when `chroma > 0` — R at `scale + chroma`, G at `scale`, B at
`scale - chroma` — isolates each color with a `feColorMatrix`, and adds them back
together with `feComposite operator="arithmetic"` (`k2=1, k3=1`). Additive
recombination keeps the colors true; `feBlend mode="screen"` would wash them out.
`chroma` is a small pixel offset (~2–5), not a fraction of `scale`. See
`buildFilter()` in `src/liquid-glass.js`.

## Specular highlight

When `glow > 0`, a final pass turns the map's **B channel** into a soft white
highlight (via `feColorMatrix`) and adds it over the lens with another
`arithmetic` composite — the bright edge reflection of real glass, keyed to the
light angle baked into the map.

## Gotchas

- Map size must equal the element size.
- Animating `scale` is cheap; animating the element's width/height forces a full
  map rebuild — avoid per-frame size changes.
- Safari caches SVG filter output by id — if you ever use the `filter` (not
  `backdrop-filter`) path for animation there, vary the id per update.

> Technique credit: Aave — *Building glass for the web*; community implementations
> at kube.io and rizroze/liquid-glass.
