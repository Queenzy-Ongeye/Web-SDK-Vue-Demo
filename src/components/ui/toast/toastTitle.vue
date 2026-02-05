<template>
    <ToastTitlePrimitive
      :class="cn('text-sm font-semibold', $attrs.class as string)"
      v-bind="attrsWithoutClass"
    >
      <slot />
    </ToastTitlePrimitive>
  </template>
  
  <script setup lang="ts">
  import { computed, useAttrs } from "vue";
  import { ToastTitle as ToastTitlePrimitive } from "radix-vue";
  import { cn } from "../../../libs/cn.js";
  
  const attrs = useAttrs();
  const attrsWithoutClass = computed(() => {
    const { class: _c, ...rest } = attrs;
    return rest;
  });
  </script>
  