<template>
    <ToastRoot
      v-model:open="openModel"
      :duration="duration"
      :class="cn(toastVariants({ variant }), $attrs.class as string)"
      v-bind="attrsWithoutClass"
    >
      <slot />
    </ToastRoot>
  </template>
  
  <script setup lang="ts">
  import { computed, useAttrs } from "vue";
  import { ToastRoot } from "radix-vue";
  import { cn } from "../../../libs/cn.js";
  import { toastVariants } from "./toastVariants.js";
  import type { ToastVariant } from "./types.js";
  
  const props = withDefaults(
    defineProps<{
      open?: boolean;
      defaultOpen?: boolean;
      duration?: number;
      variant?: ToastVariant;
      onOpenChange?: (open: boolean) => void;
    }>(),
    { variant: "default" }
  );
  
  const emit = defineEmits<{
    (e: "update:open", value: boolean): void;
  }>();
  
  const attrs = useAttrs();
  const attrsWithoutClass = computed(() => {
    const { class: _c, ...rest } = attrs;
    return rest;
  });
  
  // v-model bridge + compatibility callback
  const openModel = computed<boolean>({
    get() {
      return props.open ?? true;
    },
    set(v) {
      emit("update:open", v);
      props.onOpenChange?.(v);
    },
  });
  
  const duration = computed(() => props.duration);
  const variant = computed(() => props.variant);
  </script>
  