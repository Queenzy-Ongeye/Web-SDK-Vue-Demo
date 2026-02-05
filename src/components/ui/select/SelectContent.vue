<template>
  <teleport to="body">
    <div v-if="ctx.open.value" class="fixed inset-0 z-40" @mousedown="ctx.close" />

    <div v-if="ctx.open.value" :style="ctx.contentStyle" v-bind="$attrs">
      <slot />
    </div>

    <!-- <div
      v-if="ctx.open.value"
      ref="contentEl"
      role="listbox"
      :style="ctx.contentStyle"
      class="fixed z-50 max-h-96 overflow-auto rounded-md border bg-white shadow-md"
    >
      <slot />
    </div> -->
  </teleport>
</template>


<script setup lang="ts">
import { inject, nextTick, onMounted, ref, watch } from "vue";
import { useSelectContext } from "./context";
const ctx = useSelectContext();

const contentEl = ref<HTMLElement | null>(null);

onMounted(() => {
  ctx.contentRef.value = contentEl.value;
});

// Add a watch to update the ref if v-if toggles it
watch(() => ctx.open.value, async (isOpen) => {
  if (isOpen) {
    // Wait for Vue to render the div so contentEl is populated
    await nextTick();
    ctx.contentRef.value = contentEl.value;
    ctx.positionContent();
  }
});

// Inject the object directly (no Ref wrapper)
// const ctx = inject<SelectCtx>(SELECT_CTX_KEY);

if (!ctx) {
  throw new Error("SelectContent must be used inside <Select>");
}

// const contentEl = ref<HTMLElement | null>(null);

// onMounted(() => {
//   ctx.contentRef.value = contentEl.value;
// });
</script>

