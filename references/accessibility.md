# Accessibility

Transparency genuinely hurts some users — operating systems expose preferences
for exactly that reason. glassmith honors them; don't override them.

## System preferences

```css
/* User asked for less transparency → solid, high-contrast surface. */
@media (prefers-reduced-transparency: reduce) {
  .glass {
    background: rgb(28 28 32);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

/* Higher contrast → firmer tint and rim. */
@media (prefers-contrast: more) {
  .glass { background: rgb(var(--glass-tint) / 0.85); }
}

/* Reduced motion → no liquid animation. */
@media (prefers-reduced-motion: reduce) {
  .glass { transition: none; animation: none; }
}
```

glassmith ships these in `glass.css`.

## Text contrast

WCAG 2.2: body text ≥ 4.5:1, large/UI text ≥ 3:1. Contrast is computed against the
*composited* color — and the background behind glass varies, so the worst case can
fail. Mitigations:

- Give the tint enough alpha to set a contrast floor.
- Put text on a slightly more opaque "pill" inside the glass.
- A subtle `text-shadow` as a last resort.
- Never assume text is legible "on most backgrounds" — check the worst one.

## General

Glass is decorative. Don't encode information in transparency alone, and make sure
every interactive glass control still has a visible focus state and accessible
name.
