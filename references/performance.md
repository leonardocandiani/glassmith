# Performance

`backdrop-filter` is expensive: every frame, the browser copies the pixels behind
the element, applies the filter (blur is a costly convolution at large radii;
displacement is heavier still), and recomposes. Overlapping glass multiplies the
cost.

Concrete rules:

1. **Limit blur radius.** 14px is already costly; 40px+ tanks FPS on mobile.
   The crystalline default (2px) is cheap, and refraction looks great with little
   or no blur on top.

2. **`will-change` sparingly.** glassmith sets `will-change: backdrop-filter` on
   `.glass--refract`. It promotes a layer (good) but costs GPU memory — don't put
   it on dozens of elements.

3. **`contain: layout paint`** on glass surfaces limits what must be reprocessed.

4. **Don't animate size.** Animating the element's width/height rebuilds the
   displacement map every frame. Animate `transform`/`opacity`, or the filter's
   `scale`, instead.

5. **Avoid glass over fast-scrolling content** — each scroll frame reprocesses the
   backdrop.

6. **Reuse maps.** The displacement map is generated once per size and cached per
   element; resize regenerates it (debounced).

7. **Fewer, larger panels** beat many small overlapping glass elements.
