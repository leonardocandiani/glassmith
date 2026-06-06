# CSS recipes

Copy-paste starting points. All values are sane defaults — tune via tokens.

## Crystalline base (works in every browser)

```css
.glass {
  background: rgb(255 255 255 / 0.1);             /* tint — don't omit */
  -webkit-backdrop-filter: blur(2px) saturate(160%);   /* Safari/iOS need -webkit- */
  backdrop-filter: blur(2px) saturate(160%);
  border: 1px solid rgb(255 255 255 / 0.5);       /* lit rim */
  border-radius: 24px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 0.25);       /* depth */
}
```

The default is crystalline — a light blur so you see *through* the glass. Raise
the blur for a frostier look. Reference ranges: blur 2–20px (2 = crystalline,
higher = frostier), saturate 150–180%, tint alpha 0.08–0.18, border alpha
0.4–0.6.

## Dark mode

The difference is the tint and rim, not the blur. A translucent black tint
disappears on dark backgrounds — use a darker, more opaque tint and let a white
rim carry readability.

```css
@media (prefers-color-scheme: dark) {
  .glass {
    background: rgb(17 25 40 / 0.55);     /* opaque-ish dark tint */
    border: 1px solid rgb(255 255 255 / 0.12);
    box-shadow: 0 8px 32px rgb(0 0 0 / 0.45);
  }
}
```

## Specular highlight (inset)

```css
.glass {
  box-shadow:
    inset 0 1px 1px rgb(255 255 255 / 0.45),   /* light from above */
    inset 0 -1px 1px rgb(0 0 0 / 0.15),        /* shaded underside */
    0 8px 32px rgb(0 0 0 / 0.25);              /* depth */
}
```

## Gradient rim light (masked pseudo-element)

```css
.glass { position: relative; border-radius: 16px; }
.glass::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
  background: linear-gradient(135deg,
    rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.05) 50%, rgb(255 255 255 / 0.2));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  pointer-events: none;
}
```

## Fallback when backdrop-filter is unsupported

```css
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: rgb(40 40 48 / 0.85); }  /* solid-ish, readable */
}
```
