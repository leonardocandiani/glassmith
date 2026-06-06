/* ============================================================================
 * glassmith — liquid-glass.js
 * ----------------------------------------------------------------------------
 * Crystalline optical refraction for glass surfaces, following the technique
 * Aave documented in "Building glass for the web".
 *
 * It generates a per-element displacement map (a refraction vector field in the
 * R/G channels, plus a specular height in B) and drives an SVG filter that:
 *   - bends the backdrop with feDisplacementMap (the refraction)
 *   - splits R/G/B by a few px and recombines additively (chromatic aberration,
 *     via feComposite arithmetic — the clean way, like Aave, not feBlend screen)
 *   - adds a specular highlight read from the map's blue channel
 *
 * HONEST BROWSER SUPPORT:
 *   This module drives refraction through `backdrop-filter: url(#svgFilter)`,
 *   which is Chromium-only (Chrome, Edge, Brave, Arc, Opera). Safari and Firefox
 *   ignore SVG filters in backdrop-filter (WebKit bug #245510). On those
 *   browsers this module does NOTHING and you keep the crystalline base from
 *   glass.css. That is by design — never promise refraction you can't deliver.
 *
 *   (Aave's cross-browser approach refracts a COPY of the content via `filter`
 *    rather than the live backdrop; see references/svg-refraction.md. glassmith
 *    ships the backdrop approach for drop-in use and is honest about its reach.)
 *
 * Zero dependencies. ES module. Framework-agnostic.
 *
 * Credit: technique by Aave (aave.com/design/building-glass-for-the-web).
 * ========================================================================== */

const NS = "http://www.w3.org/2000/svg";
let uid = 0;
let svgRoot = null;
let roGlobal = null;
const tracked = new WeakMap();
const debounceTimers = new WeakMap();

/* ---------------------------------------------------------------------------
 * Support detection. @supports lies on Safari (reports url() backdrop filters
 * as supported, then ignores them), so we detect the engine instead.
 * ------------------------------------------------------------------------- */
export function supportsRefraction() {
  if (typeof navigator === "undefined") return false;
  const brands = navigator.userAgentData && navigator.userAgentData.brands;
  if (brands && brands.length) {
    return brands.some((b) =>
      /Chromium|Google Chrome|Microsoft Edge|Opera/i.test(b.brand)
    );
  }
  const ua = navigator.userAgent;
  const isFirefox = /Firefox|FxiOS/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR/.test(ua);
  return /Chrome|Chromium|Edg|OPR/.test(ua) && !isFirefox && !isSafari;
}

/* Signed distance to a rounded rectangle centered at the origin. */
function sdRoundedRect(px, py, halfW, halfH, r) {
  const qx = Math.abs(px) - halfW + r;
  const qy = Math.abs(py) - halfH + r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
}

/* ---------------------------------------------------------------------------
 * Build the displacement map as a data-URL PNG.
 *   R/G = displacement vector: a separable lens field that bends the body
 *         toward the rim, seamless in any shape, so the glass reads as a real
 *         lens, not a blur.
 *   B   = specular height on the lit edge, for the spec pass.
 * ------------------------------------------------------------------------- */
function buildDisplacementMap(width, height, radius, curvature, lightAngle) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const img = ctx.createImageData(w, h);
  const data = img.data;

  const halfW = w / 2;
  const halfH = h / 2;
  const r = Math.min(radius, halfW, halfH);
  const la = (lightAngle == null ? 45 : lightAngle) * Math.PI / 180;
  const lx = Math.cos(la);
  const ly = Math.sin(la);
  const clamp = (v) => (v < -1 ? -1 : v > 1 ? 1 : v);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x - halfW + 0.5;
      const py = y - halfH + 0.5;
      const d = sdRoundedRect(px, py, halfW, halfH, r);

      let dx = 0, dy = 0, spec = 0;
      if (d <= 0) {
        // SEPARABLE lens field: each axis displaces toward its own edge,
        // independently. Each axis's sign flip lands exactly where that axis's
        // displacement is zero (px=0 / py=0), so it's seamless in ANY shape —
        // long pill or rectangular card alike (the SDF skeleton would tear a
        // rectangle into several seams). curvature concentrates the bend at the rim.
        const ax = px / halfW, ay = py / halfH;          // -1..1 per axis
        const ex = Math.pow(Math.abs(ax), curvature);    // 0 center → 1 edge
        const ey = Math.pow(Math.abs(ay), curvature);
        dx = -Math.sign(ax) * ex;
        dy = -Math.sign(ay) * ey;
        const sl = Math.hypot(dx, dy) || 1;              // specular toward the light at the rim
        spec = Math.max(0, (-dx / sl) * lx + (-dy / sl) * ly) * Math.max(ex, ey);
      }

      const i = (y * w + x) * 4;
      data[i] = 128 + clamp(dx) * 127;      // R → X
      data[i + 1] = 128 + clamp(dy) * 127;  // G → Y
      data[i + 2] = 128 + spec * 127;        // B → specular height
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

const el = (tag, attrs) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
};

function ensureSvgRoot() {
  if (svgRoot && document.body.contains(svgRoot)) return svgRoot;
  svgRoot = document.createElementNS(NS, "svg");
  svgRoot.setAttribute("aria-hidden", "true");
  svgRoot.style.cssText = "position:absolute;overflow:hidden;width:0;height:0";
  document.body.appendChild(svgRoot);
  return svgRoot;
}

/* ---------------------------------------------------------------------------
 * Build a fresh SVG filter for one surface. A new id each call sidesteps
 * Safari's filter-output cache (the glass would otherwise freeze on update).
 *   chroma = inter-channel split in px (keep small, ~2–5).
 *   glow   = specular strength (0 disables).
 * ------------------------------------------------------------------------- */
function buildFilter(mapUrl, w, h, scale, chroma, blur, glow) {
  const root = ensureSvgRoot();
  const id = `glassmith-${++uid}`;
  const margin = Math.max(30, Math.round(Math.min(w, h) * 0.6)); // room so big displacement isn't clipped
  const f = el("filter", {
    id,
    filterUnits: "userSpaceOnUse",
    primitiveUnits: "userSpaceOnUse",
    "color-interpolation-filters": "sRGB",
    x: -margin, y: -margin, width: w + 2 * margin, height: h + 2 * margin,
  });

  // Map: neutral grey base, then the lens map composited over it (Aave structure).
  // The feImage gets both href (modern) and xlink:href via namespace (older Safari).
  f.appendChild(el("feFlood", { "flood-color": "rgb(128,128,128)", "flood-opacity": "1", result: "mapBg" }));
  const feImg = document.createElementNS(NS, "feImage");
  feImg.setAttribute("href", mapUrl);
  feImg.setAttributeNS("http://www.w3.org/1999/xlink", "href", mapUrl);
  feImg.setAttribute("x", "0");
  feImg.setAttribute("y", "0");
  feImg.setAttribute("width", String(w));
  feImg.setAttribute("height", String(h));
  feImg.setAttribute("preserveAspectRatio", "none");
  feImg.setAttribute("result", "rawMap");
  f.appendChild(feImg);
  f.appendChild(el("feComposite", { in: "rawMap", in2: "mapBg", operator: "over", result: "map" }));

  let src = "SourceGraphic";
  if (blur > 0) {
    f.appendChild(el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: blur, result: "blurred" }));
    src = "blurred";
  }

  const disp = (sc, result) => el("feDisplacementMap", { in: src, in2: "map", scale: sc, xChannelSelector: "R", yChannelSelector: "G", result });
  const chan = (inp, values, result) => el("feColorMatrix", { in: inp, type: "matrix", values, result });

  if (chroma > 0) {
    f.appendChild(disp(scale + chroma, "rawR"));
    f.appendChild(chan("rawR", "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "dR"));
    f.appendChild(disp(scale, "rawG"));
    f.appendChild(chan("rawG", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "dG"));
    f.appendChild(disp(scale - chroma, "rawB"));
    f.appendChild(chan("rawB", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", "dB"));
    f.appendChild(el("feComposite", { in: "dR", in2: "dG", operator: "arithmetic", k1: 0, k2: 1, k3: 1, k4: 0, result: "rg" }));
    f.appendChild(el("feComposite", { in: "rg", in2: "dB", operator: "arithmetic", k1: 0, k2: 1, k3: 1, k4: 0, result: "lens" }));
  } else {
    f.appendChild(disp(scale, "lens"));
  }

  if (glow > 0) {
    // specular: the map's blue channel as a soft white highlight, added over.
    f.appendChild(el("feColorMatrix", {
      in: "map", type: "matrix",
      values: `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 ${1.2 * glow} 0 ${-0.5 * 1.2 * glow}`,
      result: "spec",
    }));
    f.appendChild(el("feComposite", { in: "spec", in2: "lens", operator: "arithmetic", k1: 0, k2: 1, k3: 1, k4: 0 }));
  }

  root.appendChild(f);
  return id;
}

function readToken(element, name, fallback) {
  const n = parseFloat(getComputedStyle(element).getPropertyValue(name).trim());
  return Number.isFinite(n) ? n : fallback;
}

function numAttr(element, key, fallback) {
  const v = element.dataset[`glass${key[0].toUpperCase()}${key.slice(1)}`];
  const n = v == null ? NaN : parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
}

/* ---------------------------------------------------------------------------
 * Public: turn one element into a refracting glass surface.
 * Options (all optional; defaults read from CSS tokens / data-attrs):
 *   scale      max displacement px         (--glass-refract-scale | 100)
 *   chroma     inter-channel split px      (--glass-chroma | 3)
 *   curvature  rim-concentration exponent  (1.6)
 *   blur       crystalline blur kept on    (--glass-blur | 1)
 *   glow       specular strength           (1.8)
 *   lightAngle specular light angle deg    (45)
 *   force      activate off-Chromium       (false)
 * Returns the filter id, or null if refraction isn't active.
 * ------------------------------------------------------------------------- */
export function refract(element, options = {}) {
  if (!element || typeof document === "undefined") return null;
  if (!options.force && !supportsRefraction()) return null;

  const rect = element.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (!w || !h) return null;

  const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
  const scale = options.scale ?? readToken(element, "--glass-refract-scale", 100);
  const chroma = options.chroma ?? readToken(element, "--glass-chroma", 3);
  const curvature = options.curvature ?? 1.6;
  const blur = options.blur ?? readToken(element, "--glass-blur", 1);
  const glow = options.glow ?? 1.8;
  const saturate = options.saturate ?? readToken(element, "--glass-saturate", 160);
  const brightness = options.brightness ?? readToken(element, "--glass-brightness", 1.06);

  const map = buildDisplacementMap(w, h, radius, curvature, options.lightAngle);
  const id = buildFilter(map, w, h, scale, chroma, blur, glow);

  const value = `url(#${id}) saturate(${saturate}%) brightness(${brightness})`;
  element.style.backdropFilter = value;
  element.style.webkitBackdropFilter = value;
  element.dataset.glassmithActive = "true";

  // drop the previous (fresh-id) filter node to avoid buildup
  const prev = tracked.get(element);
  if (prev && svgRoot) {
    const old = svgRoot.querySelector(`#${prev}`);
    if (old) old.remove();
  }
  tracked.set(element, id);
  return id;
}

/* ---------------------------------------------------------------------------
 * Public: refract every element matching a selector (default .glass--refract).
 * Reads per-element overrides from data-glass-* attributes and keeps maps in
 * sync on resize.
 * ------------------------------------------------------------------------- */
export function refractAll(selector = ".glass--refract", options = {}) {
  if (typeof document === "undefined") return [];
  const els = Array.from(document.querySelectorAll(selector));
  if (!options.force && !supportsRefraction()) return [];

  const apply = (e) =>
    refract(e, {
      ...options,
      scale: numAttr(e, "scale", options.scale),
      chroma: numAttr(e, "chroma", options.chroma),
      curvature: numAttr(e, "curvature", options.curvature),
      glow: numAttr(e, "glow", options.glow),
    });

  els.forEach(apply);

  if (typeof ResizeObserver !== "undefined") {
    if (roGlobal) roGlobal.disconnect(); // don't accumulate observers across calls
    roGlobal = new ResizeObserver((entries) => {
      for (const en of entries) {
        clearTimeout(debounceTimers.get(en.target));
        debounceTimers.set(en.target, setTimeout(() => apply(en.target), 120));
      }
    });
    els.forEach((e) => roGlobal.observe(e));
  }

  return els;
}

/* Public: remove refraction, reverting to the crystalline base. */
export function clearRefraction(element) {
  if (!element) return;
  element.style.backdropFilter = "";
  element.style.webkitBackdropFilter = "";
  delete element.dataset.glassmithActive;
  const id = tracked.get(element);
  if (id && svgRoot) {
    const f = svgRoot.querySelector(`#${id}`);
    if (f) f.remove();
  }
}

/* Auto-init: add data-glassmith-auto to the <script> tag to refract all
 * .glass--refract elements once the DOM is ready. */
if (typeof document !== "undefined") {
  const self = document.currentScript;
  if (self && self.hasAttribute("data-glassmith-auto")) {
    const run = () => refractAll();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", run, { once: true });
    } else {
      run();
    }
  }
}

export default { refract, refractAll, clearRefraction, supportsRefraction };
