<template>
  <div ref="itemEl" role="option" tabindex="0" data-select-item="true" :aria-selected="isSelected"
    :data-disabled="disabled ? 'true' : undefined" :class="cn(
      'relative flex w-full cursor-default select-none items-center rounded-sm py-2 pl-8 pr-2 text-sm outline-none',
      'focus:bg-accent focus:text-accent-foreground',
      disabled && 'pointer-events-none opacity-50',
      props.class
    )" @click="onClick" @keydown="onKeydown">
    <span class="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <component v-if="isSelected" :is="ctx.CheckIcon" class="h-4 w-4" />
    </span>

    <span ref="labelEl">
      <slot />
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from "vue";
import type { Ref } from "vue";
import { cn } from "../../../libs/cn";
import type { SelectCtx, SelectValueType } from "./context";
import { SELECT_CTX_KEY } from "./context";
import { useSelectContext } from "./context";
const ctx = useSelectContext();

const props = defineProps<{
  value: SelectValueType;
  disabled?: boolean;
  class?: string;
}>();

// SelectItem.vue

// 1. Inject the object directly (remove Ref wrapper)
// const ctx = inject<SelectCtx>(SELECT_CTX_KEY);

if (!ctx) {
  throw new Error("SelectItem must be used inside <Select>");
}

// 2. Remove 'const ctx = ctxRef.value;' entirely

const itemEl = ref<HTMLElement | null>(null);
const labelEl = ref<HTMLElement | null>(null);

const disabled = computed(() => !!props.disabled);

// 3. This will now work because ctx is defined
const isSelected = computed(() => ctx.modelValue.value === props.value);


let unregister: (() => void) | null = null;

onMounted(() => {
  const label =
    (labelEl.value?.textContent || "").trim() || String(props.value);

  unregister = ctx.registerItem({
    value: props.value,
    label,
    disabled: disabled.value,
  });
});

onBeforeUnmount(() => {
  unregister?.();
});

function onClick() {
  if (disabled.value) return;
  ctx.selectValue(props.value);
}

function onKeydown(e: KeyboardEvent) {
  if (disabled.value) return;

  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    ctx.selectValue(props.value);
  }

  if (e.key === "Escape") {
    e.preventDefault();
    ctx.close();
    ctx.triggerRef.value?.focus();
  }
}
</script>
