<!-- ============================================================================
  glassmith — <Glass /> for Vue 3
  ----------------------------------------------------------------------------
  Applies the glassmith classes and, when `refract` is on, wires up real
  optical refraction via liquid-glass.js (Chromium only — crystalline base
  fallback everywhere else).

  Requires glass-tokens.css and glass.css imported once in your app.

  Usage:
    <Glass variant="card" refract>…</Glass>
  ========================================================================= -->

<template>
  <component :is="as" ref="el" :class="classes">
    <slot />
  </component>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { refract as applyRefraction, clearRefraction } from "../../src/liquid-glass.js";

const props = defineProps({
  as: { type: String, default: "div" },
  variant: { type: String, default: "" }, // card | bar | pill
  thickness: { type: String, default: "" }, // thin | thick
  grain: { type: Boolean, default: false },
  refract: { type: Boolean, default: false },
  scale: { type: Number, default: undefined },
  chroma: { type: Number, default: undefined },
});

const el = ref(null);

const classes = computed(() =>
  [
    "glass",
    props.variant && `glass--${props.variant}`,
    props.thickness && `glass--${props.thickness}`,
    props.grain && "glass--grain",
    props.refract && "glass--refract",
  ]
    .filter(Boolean)
    .join(" ")
);

let ro = null;

function activate() {
  const node = el.value;
  if (!node || !props.refract) return;
  applyRefraction(node, { scale: props.scale, chroma: props.chroma });
  if (typeof ResizeObserver !== "undefined") {
    ro?.disconnect();
    ro = new ResizeObserver(() =>
      applyRefraction(node, { scale: props.scale, chroma: props.chroma })
    );
    ro.observe(node);
  }
}

function deactivate() {
  ro?.disconnect();
  ro = null;
  if (el.value) clearRefraction(el.value);
}

onMounted(activate);
onBeforeUnmount(deactivate);
watch(
  () => [props.refract, props.scale, props.chroma],
  () => {
    deactivate();
    activate();
  }
);
</script>
