<template>
  <button @click="ctx.toggle()" type="button" ref="triggerEl"
    class="flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm"
    :aria-expanded="ctx.open.value">
    <span>
      <slot>
        <!-- 3. Use .value for ComputedRefs inside the object -->
        {{ ctx.selectedLabel.value || 'Select...' }}
      </slot>
    </span>

    <svg class="h-4 w-4 opacity-50" viewBox="0 0 20 20" fill="currentColor">
      <path d="M5.25 7.5L10 12.25L14.75 7.5" />
    </svg>
  </button>
</template>

<script setup lang="ts">
import { inject, onMounted, ref } from "vue";
import type { SelectCtx } from "./context";
import { SELECT_CTX_KEY } from "./context";''
import { useSelectContext } from "./context";
const ctx = useSelectContext();

// 1. Inject the object directly, not a Ref
// const ctx = inject<SelectCtx>(SELECT_CTX_KEY);

if (!ctx) {
  throw new Error("SelectTrigger must be used inside <Select>");
}

const triggerEl = ref<HTMLButtonElement | null>(null);

onMounted(() => {
  // 2. Assign the actual element to the context's triggerRef
  ctx.triggerRef.value = triggerEl.value;
});
</script>
