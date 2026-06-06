/* ============================================================================
 * glassmith — <Glass /> for React
 * ----------------------------------------------------------------------------
 * A thin wrapper that applies the glassmith classes and, when `refract` is on,
 * wires up real optical refraction via liquid-glass.js (Chromium only — it
 * falls back to the crystalline base everywhere else, automatically).
 *
 * Requires glass-tokens.css and glass.css imported once in your app, and
 * liquid-glass.js available (copy src/ into your project or install the pkg).
 *
 * Usage:
 *   import { Glass } from "./Glass";
 *   <Glass variant="card" refract>…</Glass>
 * ========================================================================== */

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ElementType,
  type ReactNode,
} from "react";
import { refract as applyRefraction, clearRefraction } from "../../src/liquid-glass.js";

type Variant = "card" | "bar" | "pill";
type Thickness = "thin" | "thick";

export interface GlassProps {
  as?: ElementType;
  variant?: Variant;
  thickness?: Thickness;
  /** Add the faint material grain overlay. */
  grain?: boolean;
  /** Enable real refraction (Chromium); no-op + crystalline base elsewhere. */
  refract?: boolean;
  /** Max displacement in px when refracting. */
  scale?: number;
  /** Chromatic split in px between channels (~2–5). */
  chroma?: number;
  className?: string;
  children?: ReactNode;
  [key: string]: unknown;
}

export const Glass = forwardRef<HTMLElement, GlassProps>(function Glass(
  {
    as: Tag = "div",
    variant,
    thickness,
    grain = false,
    refract = false,
    scale,
    chroma,
    className = "",
    children,
    ...rest
  },
  ref
) {
  const innerRef = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => innerRef.current as HTMLElement, []);

  const classes = [
    "glass",
    variant && `glass--${variant}`,
    thickness && `glass--${thickness}`,
    grain && "glass--grain",
    refract && "glass--refract",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    const el = innerRef.current;
    if (!el || !refract) return;

    let alive = true;
    applyRefraction(el, { scale, chroma });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (alive) applyRefraction(el, { scale, chroma });
          })
        : null;
    ro?.observe(el);

    return () => {
      alive = false;
      ro?.disconnect();
      clearRefraction(el);
    };
  }, [refract, scale, chroma]);

  return (
    <Tag ref={innerRef} className={classes} {...rest}>
      {children}
    </Tag>
  );
});

export default Glass;
